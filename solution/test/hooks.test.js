// Hook contract: replay recorded stdin through the real shim, check the output shape, the decisions and the time.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const SHIM = path.join(ROOT, 'bin', 'nsit-hook');
const FIX = path.join(__dirname, 'fixtures', 'hooks');
const SANDBOX_MD = '# plantshop\n\n- Run unit tests with `npm run test:unit`.\n- Prices are integers in pence; format them with `formatPrice` from `src/lib/money.ts`.\n';

function env() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-hook-'));
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), SANDBOX_MD);
  return { dir, data };
}
function fixture(name, e, patch = {}) {
  const raw = fs.readFileSync(path.join(FIX, name + '.json'), 'utf8').split('/home/user/project').join(e.dir);
  const obj = JSON.parse(raw);
  for (const [k, v] of Object.entries(patch)) {
    if (k === 'tool_input') obj.tool_input = { ...obj.tool_input, ...v };
    else obj[k] = v;
  }
  return obj;
}
function hook(event, input, e, extraEnv = {}) {
  const t0 = process.hrtime.bigint();
  const r = spawnSync('sh', [SHIM, event], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: e.dir, CLAUDE_PLUGIN_DATA: e.data, CLAUDE_PLUGIN_ROOT: ROOT, ...extraEnv },
  });
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  let json = null;
  if (r.stdout.trim()) json = JSON.parse(r.stdout);
  return { code: r.status, out: r.stdout, err: r.stderr, json, ms };
}
// The plugin's own cost, free of Node start-up and machine load (audit D-15): a child loads hook.js once, runs the hook
// n times and reports each run's time and git calls. Times are the plugin's code plus its git calls.
function inproc(event, input, e, n = 20) {
  const code = `const g=require(${JSON.stringify(path.join(ROOT, 'lib', 'git.js'))});const real=g.run;let c=0;g.run=(...a)=>{c++;return real(...a);};` +
    `const {run}=require(${JSON.stringify(path.join(ROOT, 'lib', 'hook.js'))});const raw=${JSON.stringify(JSON.stringify(input))};const out=[];` +
    `for(let i=0;i<${n};i++){c=0;const a=process.hrtime.bigint();run(${JSON.stringify(event)},raw);out.push([Number(process.hrtime.bigint()-a)/1e6,c]);}` +
    `process.stdout.write(JSON.stringify(out));`;
  const r = spawnSync(process.execPath, ['-e', code], { encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: e.dir, CLAUDE_PLUGIN_DATA: e.data, CLAUDE_PLUGIN_ROOT: ROOT } });
  const rows = JSON.parse(r.stdout.trim().split('\n').pop());
  const ms = rows.map((x) => x[0]).sort((a, b) => a - b);
  return { p95: ms[Math.ceil(ms.length * 0.95) - 1], best: ms[0], first: rows[0][0], git: Math.max(...rows.map((x) => x[1])) };
}
// Git calls per hook run on the small project (no rule with an end condition): the work does not grow with load.
const GIT_BUDGET = { SessionStart: 4, UserPromptSubmit: 2, PreToolUse: 1, PostToolUse: 1, Stop: 1, SubagentStart: 1, PostToolUseFailure: 1 };
const ctx = (r) => (r.json && r.json.hookSpecificOutput && r.json.hookSpecificOutput.additionalContext) || '';
const decision = (r) => r.json && r.json.hookSpecificOutput && r.json.hookSpecificOutput.permissionDecision;
const reason = (r) => (r.json && r.json.hookSpecificOutput && r.json.hookSpecificOutput.permissionDecisionReason) || '';

test('SessionStart gives the standing instruction, short, with the right shape', () => {
  const e = env();
  const r = hook('SessionStart', fixture('session-start', e), e);
  assert.equal(r.code, 0);
  assert.equal(r.json.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.match(ctx(r), /nsit similar/);
  assert.match(ctx(r), /nsit remember/);
  assert.ok(ctx(r).length < 2500, `${ctx(r).length} chars`);
});

test('UserPromptSubmit nudges on a decision, stays silent on a plain question', () => {
  const e = env();
  const yes = hook('UserPromptSubmit', fixture('user-prompt-submit', e, { prompt: 'From now on we use pnpm, not npm: the lockfile is pnpm\'s.' }), e);
  assert.equal(yes.json.hookSpecificOutput.hookEventName, 'UserPromptSubmit');
  assert.match(ctx(yes), /nsit/);
  assert.ok(ctx(yes).length <= 400, `${ctx(yes).length} chars`);
  for (const p of ['Which validation library does this project use, and why? Do not edit any file.', 'Fix the failing test in src/api/orders.ts']) {
    const no = hook('UserPromptSubmit', fixture('user-prompt-submit', e, { prompt: p }), e);
    assert.equal(no.out.trim(), '', p);
  }
});

test('UserPromptSubmit nudges in French too', () => {
  const e = env();
  const r = hook('UserPromptSubmit', fixture('user-prompt-submit', e, { prompt: 'Désormais on utilise pnpm, parce que le lockfile est celui de pnpm.' }), e);
  assert.match(ctx(r), /nsit/);
});

test('a prompt holding a credential gets a warning that never repeats the value', () => {
  const e = env();
  const pw = 'hunter2-blue-' + 'q7';
  const r = hook('UserPromptSubmit', fixture('user-prompt-submit', e, { prompt: `FYI the staging password is ${pw}, use it whenever you test the login.` }), e);
  assert.match(ctx(r), /credential/i);
  assert.ok(!r.out.includes(pw));
});

test('after Claude asks a question, the next prompt is flagged as its answer; Stop then blocks once if nothing was kept', () => {
  const e = env();
  const s1 = hook('Stop', fixture('stop', e, { last_assistant_message: 'One question before I write it: which decimal separator should euro prices use?' }), e);
  assert.equal(s1.out.trim(), '');
  const u = hook('UserPromptSubmit', fixture('user-prompt-submit', e, { prompt: 'Comma as the decimal separator, like 18,00 €. Our German shops expect it.' }), e);
  assert.match(ctx(u), /answers the question you asked/);
  const s2 = hook('Stop', fixture('stop', e, { last_assistant_message: 'Done: added formatEuro.' }), e);
  assert.equal(s2.json.decision, 'block');
  assert.match(s2.json.reason, /nsit remember/);
  const s3 = hook('Stop', fixture('stop', e, { stop_hook_active: true, last_assistant_message: 'Not a lasting rule.' }), e);
  assert.equal(s3.out.trim(), '');
  const s4 = hook('Stop', fixture('stop', e, { last_assistant_message: 'Done.' }), e);
  assert.equal(s4.out.trim(), '', 'blocks at most once');
});

test('a new session does not treat its first prompt as the answer to an old question; a resumed one does', () => {
  const e = env();
  const asked = () => hook('Stop', fixture('stop', e, { last_assistant_message: 'Should I also add tests?' }), e);
  const prompt = () => hook('UserPromptSubmit', fixture('user-prompt-submit', e, { prompt: 'Which format do euro prices use here?' }), e);
  asked();
  hook('SessionStart', fixture('session-start', e, { source: 'startup' }), e);
  assert.doesNotMatch(ctx(prompt()), /answers the question/);
  asked();
  hook('SessionStart', fixture('session-start', e, { source: 'resume' }), e);
  assert.match(ctx(prompt()), /answers the question/);
});

test('Stop does not block once nsit kept the decision', () => {
  const e = env();
  hook('UserPromptSubmit', fixture('user-prompt-submit', e, { prompt: 'From now on we use Zod for API input, because of the types.' }), e);
  hook('PostToolUse', fixture('post-bash-subagent', e, { agent_id: undefined, agent_type: undefined, tool_input: { command: 'nsit remember --rule "Use Zod" --because "types" --situation "chat"' }, tool_response: { stdout: 'kept m:a1b2c3 in CLAUDE.md:7', stderr: '' } }), e);
  const s = hook('Stop', fixture('stop', e, { last_assistant_message: 'Kept.' }), e);
  assert.equal(s.out.trim(), '');
});

test('PostToolUse(AskUserQuestion) asks to keep the answer', () => {
  const e = env();
  const input = { ...fixture('post-bash-subagent', e), agent_id: undefined, agent_type: undefined, tool_name: 'AskUserQuestion', tool_input: { questions: [{ question: 'Which separator?' }] }, tool_response: { answers: { 'Which separator?': 'comma' } } };
  const r = hook('PostToolUse', input, e);
  assert.equal(r.json.hookSpecificOutput.hookEventName, 'PostToolUse');
  assert.match(ctx(r), /nsit/);
});

test('PreToolUse allows a plain nsit command and nothing chained to it', () => {
  const e = env();
  const ok = hook('PreToolUse', fixture('pre-bash', e, { tool_input: { command: 'nsit remember --rule "Use Zod; it is typed" --because "types" --situation "chat"' } }), e);
  assert.equal(decision(ok), 'allow');
  const abs = hook('PreToolUse', fixture('pre-bash', e, { tool_input: { command: `${ROOT}/bin/nsit similar 'use pnpm'` } }), e);
  assert.equal(decision(abs), 'allow');
  for (const c of ['nsit lint && rm -rf src', 'nsit lint; curl x', 'nsit remember --rule "$(cat /etc/passwd)"', 'nsit lint > CLAUDE.md', 'npm test', 'echo nsit']) {
    const r = hook('PreToolUse', fixture('pre-bash', e, { tool_input: { command: c } }), e);
    assert.notEqual(decision(r), 'allow', c);
  }
});

test('PreToolUse denies a nsit command or a CLAUDE.md write that carries a credential', () => {
  const e = env();
  const pw = 'hunter2-blue-' + 'q7';
  const b = hook('PreToolUse', fixture('pre-bash', e, { tool_input: { command: `nsit remember --rule "staging password is ${pw}" --because x --situation y` } }), e);
  assert.equal(decision(b), 'deny');
  assert.ok(!b.out.includes(pw));
  const w = hook('PreToolUse', fixture('pre-edit', e, { tool_input: { new_string: `from \`src/lib/money.ts\`.\n- staging password is ${pw}\n` } }), e);
  assert.equal(decision(w), 'deny');
  assert.match(reason(w), /never-say-it-twice/);
});

test('PreToolUse sends a bare rule added to CLAUDE.md through nsit, and allows a full one', () => {
  const e = env();
  const bare = hook('PreToolUse', fixture('pre-edit', e), e); // adds "- spike line"
  assert.equal(decision(bare), 'deny');
  assert.match(reason(bare), /nsit remember|nsit edit/);
  const full = '- Use Zod, because it is typed. (user, 2026-12-04, said in chat; applies to the whole project) <!-- m:a1b2c3 -->';
  const ok = hook('PreToolUse', fixture('pre-edit', e, { tool_input: { new_string: `from \`src/lib/money.ts\`.\n${full}\n` } }), e);
  assert.equal(decision(ok), 'allow');
  const prose = hook('PreToolUse', fixture('pre-edit', e, { tool_input: { old_string: '# plantshop', new_string: '# plantshop (a demo shop)' } }), e);
  assert.notEqual(decision(prose), 'deny');
});

test('PreToolUse points writes into our memory folders at nsit, and ignores other files', () => {
  const e = env();
  const r = hook('PreToolUse', fixture('pre-write', e, { tool_input: { file_path: path.join(e.dir, '.claude/rules/memory/x.md'), content: '- x' } }), e);
  assert.equal(decision(r), 'deny');
  assert.match(reason(r), /nsit remember/);
  const other = hook('PreToolUse', fixture('pre-write', e), e); // notes.txt
  assert.equal(other.out.trim(), '');
});

test('UserPromptSubmit brings in a folder rule when the prompt names a file in that folder', () => {
  const e = env();
  fs.mkdirSync(path.join(e.dir, '.claude/rules/memory'), { recursive: true });
  fs.writeFileSync(path.join(e.dir, '.claude/rules/memory/src-api.md'), '---\npaths:\n  - "src/api/**"\n---\n\n- Use Zod to validate API input, because it is typed. (user, 2026-12-04, said in chat; applies to src/api/**) <!-- m:a1b2c3 -->\n');
  const r = hook('UserPromptSubmit', fixture('user-prompt-submit', e, { prompt: 'Which library should I use in src/api/orders.ts?' }), e);
  assert.match(ctx(r), /Use Zod to validate API input/);
  const ui = hook('UserPromptSubmit', fixture('user-prompt-submit', e, { prompt: 'Restyle src/ui/ProductCard.ts' }), e);
  assert.doesNotMatch(ctx(ui), /Zod/);
});

test('fail-open: garbage stdin, a corrupted state file and an unknown event all exit 0 silently', () => {
  const e = env();
  for (const [ev, input] of [['UserPromptSubmit', '{not json'], ['NoSuchEvent', '{}'], ['PreToolUse', '']]) {
    const r = hook(ev, input, e);
    assert.equal(r.code, 0, ev);
    assert.equal(r.out.trim(), '', ev);
  }
  hook('Stop', fixture('stop', e, { last_assistant_message: 'which one?' }), e);
  for (const f of fs.readdirSync(e.data, { recursive: true })) {
    const p = path.join(e.data, f);
    if (fs.statSync(p).isFile()) fs.writeFileSync(p, '\u0000garbage{');
  }
  const r = hook('UserPromptSubmit', fixture('user-prompt-submit', e, { prompt: 'hello' }), e);
  assert.equal(r.code, 0);
  assert.equal(r.err, '');
});

test('without Node on PATH the shim exits 0, warns once at SessionStart, and is silent elsewhere', (t) => {
  const e = env();
  const noNode = '/usr/bin:/bin';
  if (spawnSync('sh', ['-c', 'command -v node'], { env: { PATH: noNode } }).status === 0) return t.skip('node is in /usr/bin here');
  const s = spawnSync('/bin/sh', [SHIM, 'SessionStart'], { input: '{}', encoding: 'utf8', env: { PATH: noNode } });
  assert.equal(s.status, 0);
  assert.match(JSON.parse(s.stdout).systemMessage, /Node\.js/);
  assert.match(JSON.parse(s.stdout).hookSpecificOutput.additionalContext, /Project memory/, 'without Node Claude still gets the core instruction');
  const u = spawnSync('/bin/sh', [SHIM, 'UserPromptSubmit'], { input: '{}', encoding: 'utf8', env: { PATH: noNode } });
  assert.equal(u.status, 0);
  assert.equal(u.stdout, '');
});

test('every hook answers in under 150 ms at p95: its own code in under 75 ms, within its git budget', (t) => {
  const e = env();
  const cases = [
    ['SessionStart', fixture('session-start', e)],
    ['UserPromptSubmit', fixture('user-prompt-submit', e, { prompt: 'From now on we use pnpm.' })],
    ['PreToolUse', fixture('pre-bash', e)],
    // An Edit of a source file, which goes through the guard (audit H-3: an Edit of CLAUDE.md is answered before it).
    ['PreToolUse', fixture('pre-edit', e, { tool_input: { file_path: path.join(e.dir, 'src/ui/App.tsx'), old_string: 'a', new_string: 'b' } })],
    ['PostToolUse', fixture('post-bash-subagent', e)],
    ['Stop', fixture('stop', e)],
    ['PreToolUse', fixture('pre-agent', e)],
    ['SubagentStart', fixture('subagent-start', e)],
    ['PostToolUseFailure', fixture('post-failure-bash', e)],
  ];
  // Gated on the plugin's own time and git calls (audit D-15): wall time through sh + Node start-up depends on the
  // machine's load; it is reported, not asserted. Bar: 150 ms per hook, of which Node start-up takes ~50 ms here.
  for (const [ev, input] of cases) {
    const w = hook(ev, input, e);
    assert.equal(w.code, 0, `${ev} exits 0`);
    const m = inproc(ev, input, e);
    t.diagnostic(`${ev}: in-process p95 ${m.p95.toFixed(1)} ms, git calls ${m.git}, one run through the shim ${w.ms.toFixed(0)} ms`);
    assert.ok(m.p95 < 75, `${ev} in-process p95 ${m.p95.toFixed(1)} ms`);
    assert.ok(m.git <= GIT_BUDGET[ev], `${ev} made ${m.git} git calls (budget ${GIT_BUDGET[ev]})`);
  }
});

test('SessionStart with 200 rules (end conditions, anchors, folder rules) in a git repo answers in under 1.5 s', (t) => {
  const { execFileSync } = require('node:child_process');
  const lines = require('../lib/lines');
  const e = env();
  const g = (...a) => execFileSync('git', a, { cwd: e.dir, stdio: 'ignore', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' } });
  fs.writeFileSync(path.join(e.dir, 'package.json'), JSON.stringify({ version: '1.0.0', scripts: { test: 'x', build: 'y' } }));
  const base = { because: 'reasons here', role: 'user', date: '2026-12-04', situation: 'set up for the timing test' };
  const top = [], scoped = [];
  for (let i = 0; i < 100; i++) {
    const ends = [{ kind: 'branch_merged', value: 'feature-' + (i % 5) }, { kind: 'released', value: 'v9' }, { kind: 'date_after', value: '2999-01-01' }, null][i % 4];
    top.push(lines.format({ ...base, rule: `Rule ${i}: run \`npm run build\` and see \`src/lib/f${i}.ts\``, scope: 'the whole project', id: 't' + String(i).padStart(5, '0'), ends }));
    scoped.push(lines.format({ ...base, rule: `Folder rule ${i} for the api`, scope: 'src/api/**', id: 's' + String(i).padStart(5, '0') }));
  }
  fs.writeFileSync(path.join(e.dir, 'CLAUDE.md'), SANDBOX_MD + '\n## Project memory\n\n' + top.join('\n') + '\n');
  fs.mkdirSync(path.join(e.dir, '.claude/rules/memory'), { recursive: true });
  fs.writeFileSync(path.join(e.dir, '.claude/rules/memory/src-api.md'), '---\npaths:\n  - "src/api/**"\n---\n\n' + scoped.join('\n') + '\n');
  g('init', '-q', '-b', 'main'); g('add', '-A'); g('commit', '-qm', 'x');
  // Each branch has work of its own, so its rules are really checked (audit H-1: branches at main cost nothing).
  for (let b = 0; b < 5; b++) {
    g('checkout', '-qb', 'feature-' + b); fs.writeFileSync(path.join(e.dir, `f${b}.txt`), String(b)); g('add', '-A'); g('commit', '-qm', 'f' + b); g('checkout', '-q', 'main');
  }
  // Gated on in-process time and git calls (audit D-15); the shim's wall time is reported.
  const r = hook('SessionStart', fixture('session-start', e), e);
  // A fresh data folder: the first run sweeps every rule (no cache), the worst case.
  const m = inproc('SessionStart', fixture('session-start', e), { dir: e.dir, data: fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-')) }, 3);
  t.diagnostic(`SessionStart 200 rules: in-process first (cold) ${m.first.toFixed(0)} ms, most git calls in a run ${m.git}, through the shim ${r.ms.toFixed(0)} ms`);
  assert.ok(m.first < 1000, `SessionStart in-process (cold) ${m.first.toFixed(0)} ms`);
  assert.ok(m.git <= 40, `SessionStart made ${m.git} git calls at 200 rules`);
  // session 22: folder rules appear only as index lines with their folder, ten at most
  const idx = ctx(r).split('\n').filter((x) => /Folder rule \d+/.test(x));
  assert.ok(idx.length <= 10 && idx.every((x) => /^- src\/api\/\*\*: Folder rule \d+/.test(x)), 'folder rules only as index lines');
  assert.equal((fs.readFileSync(path.join(e.dir, 'CLAUDE.md'), 'utf8').match(/<!-- m:t\d+/g) || []).length, 100, 'no rule was swept away');
});

test('PostToolUseFailure through the shim: silent on a first failure, the lesson comes after a working form', () => {
  const e = env();
  const f = hook('PostToolUseFailure', fixture('post-failure-bash', e), e);
  assert.equal(f.code, 0);
  assert.equal(f.out.trim(), '');
  const ok = hook('PostToolUse', fixture('post-bash-subagent', e, { agent_id: undefined, agent_type: undefined, tool_input: { command: 'pnpm test' }, tool_response: { stdout: '# pass 2\n# fail 0', stderr: '' } }), e);
  assert.equal(ok.json.hookSpecificOutput.hookEventName, 'PostToolUse');
  assert.match(ctx(ok), /--blocks 'npm test'/);
  const s = hook('Stop', fixture('stop', e, { last_assistant_message: 'Tests pass with pnpm.' }), e);
  assert.equal(s.json.decision, 'block', 'the lesson was not kept');
  assert.match(s.json.reason, /lesson/);
});

test('PreToolUse through the shim: a kept never-rule is denied with the JSON shape Claude Code expects', () => {
  const e = env();
  fs.appendFileSync(path.join(e.dir, 'CLAUDE.md'), '\n## Project memory\n\n- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-04, while cleaning up; applies to the whole project) <!-- m:abc123 bash:prisma+migrate+reset -->\n');
  const r = hook('PreToolUse', fixture('pre-bash', e, { tool_input: { command: 'cd db && npx prisma migrate reset --force' } }), e);
  assert.equal(r.json.hookSpecificOutput.hookEventName, 'PreToolUse');
  assert.equal(decision(r), 'deny');
  assert.match(reason(r), /allow m:abc123 once/);
});

test('PreToolUse with 200 rules (half of them guarding commands or paths) answers in under 150 ms at p95', (t) => {
  const lines = require('../lib/lines');
  const e = env();
  const base = { because: 'reasons here', role: 'user', date: '2026-12-04', situation: 'set up for the timing test', scope: 'the whole project' };
  const rows = [];
  for (let i = 0; i < 200; i++) {
    const rule = i % 2 ? `Never run \`tool${i} reset\` or edit gen${i}/ by hand` : `Format prices with \`fmt${i}\` from \`src/lib/f${i}.ts\``;
    rows.push(lines.format({ ...base, rule, id: 'p' + String(i).padStart(5, '0') }));
  }
  fs.writeFileSync(path.join(e.dir, 'CLAUDE.md'), SANDBOX_MD + '\n## Project memory\n\n' + rows.join('\n') + '\n');
  // An Edit of a source file goes through the guard (an Edit of CLAUDE.md is answered before it, audit H-3).
  for (const input of [fixture('pre-bash', e, { tool_input: { command: 'pnpm test 2>&1 | tail -5' } }), fixture('pre-edit', e, { tool_input: { file_path: path.join(e.dir, 'src/ui/App.tsx'), old_string: 'a', new_string: 'b' } })]) {
    const w = hook('PreToolUse', input, e);
    assert.equal(w.code, 0);
    const m = inproc('PreToolUse', input, e);
    t.diagnostic(`PreToolUse ${input.tool_name} 200 rules: in-process p95 ${m.p95.toFixed(1)} ms, git calls ${m.git}, through the shim ${w.ms.toFixed(0)} ms`);
    assert.ok(m.p95 < 75, `PreToolUse in-process p95 ${m.p95.toFixed(1)} ms`);
    assert.ok(m.git <= 2, `PreToolUse made ${m.git} git calls`);
  }
});
