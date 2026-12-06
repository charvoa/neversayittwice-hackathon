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

test('every hook answers in under 150 ms at p95', () => {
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
  const p95of = (ev, input) => {
    const times = [];
    for (let i = 0; i < 20; i++) times.push(hook(ev, input, e).ms);
    times.sort((a, b) => a - b);
    return times[Math.floor(times.length * 0.95) - 1];
  };
  for (const [ev, input] of cases) {
    // One re-measure: on this laptop an endpoint scanner busies the CPU right after the git-heavy tests that run
    // before this one (each hook spends 1-17 ms in its own code; the rest is Node start-up). The bar stays 150 ms.
    let p95 = p95of(ev, input);
    if (p95 >= 150) p95 = p95of(ev, input);
    assert.ok(p95 < 150, `${ev} p95 ${p95.toFixed(1)} ms`);
  }
});

test('SessionStart with 200 rules (end conditions, anchors, folder rules) in a git repo answers in under 1.5 s', () => {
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
  const times = [];
  for (let i = 0; i < 3; i++) times.push(hook('SessionStart', fixture('session-start', e), e).ms);
  const best = Math.min(...times);
  assert.ok(best < 1500, `SessionStart ${times.map((t) => t.toFixed(0)).join('/')} ms`);
  const r = hook('SessionStart', fixture('session-start', e), e);
  assert.doesNotMatch(ctx(r), /Folder rule \d+/, 'never scoped text in the briefing');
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

test('PreToolUse with 200 rules (half of them guarding commands or paths) answers in under 150 ms at p95', () => {
  const lines = require('../lib/lines');
  const e = env();
  const base = { because: 'reasons here', role: 'user', date: '2026-12-04', situation: 'set up for the timing test', scope: 'the whole project' };
  const rows = [];
  for (let i = 0; i < 200; i++) {
    const rule = i % 2 ? `Never run \`tool${i} reset\` or edit gen${i}/ by hand` : `Format prices with \`fmt${i}\` from \`src/lib/f${i}.ts\``;
    rows.push(lines.format({ ...base, rule, id: 'p' + String(i).padStart(5, '0') }));
  }
  fs.writeFileSync(path.join(e.dir, 'CLAUDE.md'), SANDBOX_MD + '\n## Project memory\n\n' + rows.join('\n') + '\n');
  for (const input of [fixture('pre-bash', e, { tool_input: { command: 'pnpm test 2>&1 | tail -5' } }), fixture('pre-edit', e)]) {
    const p95of = () => {
      const t = [];
      for (let i = 0; i < 20; i++) t.push(hook('PreToolUse', input, e).ms);
      t.sort((a, b) => a - b);
      return t[18];
    };
    let p95 = p95of();
    if (p95 >= 150) p95 = p95of();
    assert.ok(p95 < 150, `PreToolUse p95 ${p95.toFixed(1)} ms`);
  }
});
