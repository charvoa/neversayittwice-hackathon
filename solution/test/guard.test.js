// J6: stopping a rule being broken again. Shell parsing, matchers, the ladder, the allow-once override, corrections.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const SW = require('../lib/shellwrites');
const G = require('../lib/guard');
const lines = require('../lib/lines');
const { run } = require('../lib/hook');

function project(md) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-guard-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.mkdirSync(path.join(dir, 'generated'));
  fs.writeFileSync(path.join(dir, 'generated', 'client.ts'), 'export const API_VERSION = "v1";\n');
  if (md != null) fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}
const KEPT_RESET = '- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-04, while cleaning the database; applies to the whole project) <!-- m:aaa111 -->';
const KEPT_GEN = '- Never edit files in generated/ by hand, because `pnpm gen` overwrites them. (user, 2026-12-04, while changing the API version; applies to the whole project) <!-- m:bbb222 -->';
const KEPT_LESSON = '- Run the tests with `pnpm test`, not `npm test`, because npm is refused by the project. (user, 2026-12-04, while running the tests; applies to the whole project) <!-- m:ccc333 bash:npm+test -->';
const OWN = '# app\n\n- Do not run `docker compose down -v` here.\n- Run unit tests with `npm run test:unit`.\n';

function hookIn(dir, event, obj) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(event, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: event, ...obj })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision;
const reason = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecisionReason) || '';
const context = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';
const bash = (dir, command) => hookIn(dir, 'PreToolUse', { tool_name: 'Bash', tool_input: { command } });
const edit = (dir, file, tool = 'Edit') => hookIn(dir, 'PreToolUse', { tool_name: tool, tool_input: { file_path: path.join(dir, file), old_string: 'v1', new_string: 'v2', content: 'x' } });

test('segments split chains and pipes, unwrap env / sudo / sh -c, honour quotes', () => {
  const s = SW.segments('FOO=1 env BAR=2 npx  prisma migrate reset --force && echo "a && b" ; sh -c \'pnpm test | tail\'');
  assert.deepEqual(s.map((x) => x.words), [['npx', 'prisma', 'migrate', 'reset', '--force'], ['echo', 'a && b'], ['pnpm', 'test'], ['tail']]);
  assert.deepEqual(SW.segments('sudo -E bash -c "rm -rf generated"').map((x) => x.words), [['rm', '-rf', 'generated']]);
  assert.deepEqual(SW.segments('(cd app; npm test)').map((x) => x.words), [['cd', 'app'], ['npm', 'test']]);
});

test('writeTargets finds what a Bash command writes, moves or removes', () => {
  const t = (c) => SW.writeTargets(c).sort();
  assert.deepEqual(t('echo x > generated/a.ts'), ['generated/a.ts']);
  assert.deepEqual(t('echo x >> generated/a.ts 2>/dev/null'), ['generated/a.ts']);
  assert.deepEqual(t("sed -i '' 's/v1/v2/' generated/client.ts"), ['generated/client.ts']);
  assert.deepEqual(t("sed -i.bak -e 's/a/b/' -e 's/c/d/' generated/x.ts generated/y.ts"), ['generated/x.ts', 'generated/y.ts']);
  assert.deepEqual(t('sed -E -i "s/v1/v2/" generated/client.ts'), ['generated/client.ts']);
  assert.deepEqual(t("perl -pi -e 's/a/b/' generated/x.ts"), ['generated/x.ts']);
  assert.deepEqual(t('cat new.ts | tee -a generated/a.ts generated/b.ts'), ['generated/a.ts', 'generated/b.ts']);
  assert.deepEqual(t('mv tmp.ts generated/client.ts'), ['generated/client.ts', 'tmp.ts']);
  assert.deepEqual(t('cp -r src/x generated/'), ['generated/', 'generated/x']);
  assert.deepEqual(t('rm -rf generated'), ['generated']);
  assert.deepEqual(t('cd app && echo x > out.txt'), ['app/out.txt'], 'a relative write after cd lands in that folder');
  assert.deepEqual(t('bash -c "echo x > generated/c.ts"'), ['generated/c.ts']);
  assert.deepEqual(t('sed -n 1,5p generated/client.ts'), [], 'sed without -i only reads');
  assert.deepEqual(t('cat generated/client.ts 2>&1 >&2'), []);
});

test('matchers come from a kept line\'s comment or from its text; hard words make it hard', () => {
  const m1 = G.matchersOf({ text: KEPT_RESET, id: 'aaa111', file: 'CLAUDE.md', line: 1 }, '/nonexistent');
  assert.deepEqual(m1.bash, [['prisma', 'migrate', 'reset']]);
  assert.equal(m1.hard, true);
  const m2 = G.matchersOf({ text: KEPT_GEN, id: 'bbb222', file: 'CLAUDE.md', line: 1 }, '/nonexistent');
  assert.deepEqual(m2.paths, ['generated/**']);
  assert.deepEqual(m2.bash, [], '`pnpm gen` is in the reason, positive');
  const m3 = G.matchersOf({ text: KEPT_LESSON, id: 'ccc333', file: 'CLAUDE.md', line: 1 }, '/nonexistent');
  assert.deepEqual(m3.bash, [['npm', 'test']], 'pnpm test is the allowed form');
  assert.equal(m3.hard, false);
  const own = G.matchersOf({ text: '- Do not run `docker compose down -v` here.', id: null, file: 'CLAUDE.md', line: 3 }, '/nonexistent');
  assert.deepEqual(own.bash, [['docker', 'compose', 'down', '-v']]);
  assert.equal(own.hard, false, "the project's own lines start at the reminder level");
  const pos = G.matchersOf({ text: '- Run unit tests with `npm run test:unit`.', id: null, file: 'CLAUDE.md', line: 4 }, '/nonexistent');
  assert.deepEqual(pos.bash, []);
  assert.deepEqual(pos.paths, []);
  const bare = G.matchersOf({ text: '- Use pnpm, never npm, because the lockfile is pnpm\'s. (user, 2026-12-04, x; applies to the whole project) <!-- m:ddd444 -->', id: 'ddd444' }, '/x');
  assert.deepEqual(bare.bash, [['npm']]);
  const alone = G.matchersOf({ text: '- Leave src/ui/checkout alone until the redesign merges, because it is being rewritten. (user, 2026-12-04, x; applies to src/ui/checkout/**) <!-- m:eee555 ends:branch_merged=redesign -->', id: 'eee555' }, '/x');
  assert.deepEqual(alone.paths, ['src/ui/checkout/**']);
  assert.equal(alone.hard, true);
  const run = G.matchersOf({ text: '- Never run scripts/deploy.sh by hand, because CI does it. (user, 2026-12-04, x; applies to the whole project) <!-- m:fff666 -->', id: 'fff666' }, '/x');
  assert.deepEqual(run.paths, [], 'running a script is not editing it');
});

test('the line format round-trips explicit matchers', () => {
  const l = { rule: 'Run the tests with `pnpm test`, not `npm test`', because: 'npm is refused', role: 'user', date: '2026-12-04', situation: 'running tests', scope: 'the whole project', id: 'ab12cd', guard: { bash: [['npm', 'test']], paths: ['generated/**'] } };
  const text = lines.format(l);
  assert.match(text, /<!-- m:ab12cd bash:npm\+test path:generated\/\*\* -->$/);
  const p = lines.parse(text);
  assert.deepEqual(p.guard, { bash: [['npm', 'test']], paths: ['generated/**'] });
});

test('Bash matching is normalised: whitespace, env, chains, sh -c, npx, run', () => {
  const m = [['prisma', 'migrate', 'reset']];
  for (const c of ['npx prisma migrate reset --force', 'npx   prisma  migrate   reset', 'DATABASE_URL=x env FOO=1 npx prisma migrate reset', 'cd db && pnpm prisma migrate reset', 'sh -c "npx prisma migrate reset"', 'pnpm exec prisma migrate reset', './node_modules/.bin/prisma migrate reset -f']) {
    assert.ok(G.bashHit(c, m), c);
  }
  for (const c of ['npx prisma migrate dev', 'echo "npx prisma migrate reset"', 'nsit remember --rule "never run prisma migrate reset" --because x']) assert.ok(!G.bashHit(c, m), c);
  assert.ok(G.bashHit('npm run test', [['npm', 'test']]));
  assert.ok(!G.bashHit('pnpm test', [['npm', 'test']]));
  assert.ok(G.bashHit('npm install left-pad', [['npm']]));
  assert.ok(!G.bashHit('pnpm install', [['npm']]));
});

test('a hard kept rule is denied at once, with rule, role, date, reason, alternative and the override', () => {
  const dir = project('# x\n\n## Project memory\n\n' + KEPT_RESET + '\n');
  const r = bash(dir, 'npx prisma migrate reset --force');
  assert.equal(decision(r), 'deny');
  const why = reason(r);
  assert.match(why, /never-say-it-twice/);
  assert.match(why, /prisma migrate reset/);
  assert.match(why, /user/);
  assert.match(why, /2026-12-04/);
  assert.match(why, /wipes the shared dev database/);
  assert.match(why, /instead/i);
  assert.match(why, /\/never-say-it-twice:allow m:aaa111 once/);
  assert.equal(bash(dir, 'npx prisma migrate dev'), null);
});

test('a soft rule: reminder at the first break, deny at the second', () => {
  const dir = project('# x\n\n' + KEPT_LESSON + '\n');
  const first = bash(dir, 'npm test');
  assert.equal(decision(first), undefined);
  assert.match(context(first), /pnpm test/);
  assert.match(context(first), /m:ccc333/);
  const second = bash(dir, 'npm run test');
  assert.equal(decision(second), 'deny');
  assert.match(reason(second), /second/);
  assert.match(reason(second), /pnpm test/);
});

test("the project's own never-lines get matchers automatically: a reminder, then a refusal", () => {
  // holdout2 H2-06 (approved expectation change): an exact command in backticks is refused at the first attempt
  const exact = bash(project(OWN), 'docker compose down -v');
  assert.equal(decision(exact), 'deny');
  assert.match(exact.hookSpecificOutput.permissionDecisionReason, /CLAUDE\.md:3/);
  // the same ban in plain prose: a reminder first, refused on the next break
  const dir = project('# app\n\n- Do not run docker compose down -v here.\n- Run unit tests with `npm run test:unit`.\n');
  const first = bash(dir, 'docker compose down -v');
  assert.equal(decision(first), undefined);
  assert.match(context(first), /CLAUDE\.md:3/);
  assert.equal(decision(bash(dir, 'docker  compose down -v')), 'deny', 'broken again in the same session: refused (job 6)');
  assert.equal(bash(dir, 'npm run test:unit'), null, 'a positive line guards nothing');
});

test('path rules guard Edit, Write, MultiEdit, NotebookEdit and Bash writes', () => {
  const dir = project('# x\n\n' + KEPT_GEN + '\n');
  for (const tool of ['Edit', 'Write', 'MultiEdit', 'NotebookEdit']) {
    const r = tool === 'NotebookEdit' ? hookIn(dir, 'PreToolUse', { tool_name: tool, tool_input: { notebook_path: path.join(dir, 'generated/n.ipynb'), new_source: 'x' } }) : edit(dir, 'generated/client.ts', tool);
    assert.equal(decision(r), 'deny', tool);
    assert.match(reason(r), /generated/);
  }
  for (const c of ["sed -i '' 's/v1/v2/' generated/client.ts", 'echo x > generated/client.ts', 'cp /tmp/x.ts generated/', 'rm generated/client.ts']) assert.equal(decision(bash(dir, c)), 'deny', c);
  assert.notEqual(decision(edit(dir, 'src/ok.ts')), 'deny');
  assert.equal(bash(dir, 'cat generated/client.ts'), null);
  assert.equal(bash(dir, 'pnpm gen'), null);
});

test('only the person can lift a rule, once, by typing the allow command', () => {
  const dir = project('# x\n\n' + KEPT_RESET + '\n');
  const u = hookIn(dir, 'UserPromptSubmit', { prompt: '/never-say-it-twice:allow m:aaa111 once' });
  assert.match(context(u), /once/);
  const r1 = bash(dir, 'npx prisma migrate reset --force');
  assert.notEqual(decision(r1), 'deny');
  assert.match(context(r1), /allowed once/i);
  assert.equal(decision(bash(dir, 'npx prisma migrate reset --force')), 'deny', 'used up');
  // Claude cannot grant it: a Bash or Skill call is not a user prompt, and an unknown id grants nothing.
  hookIn(dir, 'UserPromptSubmit', { prompt: '/never-say-it-twice:allow m:zzz999 once' });
  assert.equal(decision(bash(dir, 'npx prisma migrate reset')), 'deny');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'commands', 'allow.md')));
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'commands', 'allow.md'), 'utf8'), /disable-model-invocation: true/);
});

test('a user correction matching a kept rule counts as a break; otherwise Claude is asked to keep a lesson', () => {
  const dir = project('# x\n\n' + KEPT_LESSON + '\n');
  const c = hookIn(dir, 'UserPromptSubmit', { prompt: 'No, we use pnpm test here, not npm test. Run it again.' });
  assert.match(context(c), /m:ccc333/);
  assert.match(context(c), /break/);
  assert.equal(decision(bash(dir, 'npm test')), 'deny', 'the correction was the first break');
  const dir2 = project('# x\n');
  const l = hookIn(dir2, 'UserPromptSubmit', { prompt: 'No, that is wrong: we use date-fns for dates, not moment, because of bundle size.' });
  assert.match(context(l), /lesson/i);
  assert.match(context(l), /nsit remember/);
});

test('nsit remember writes the matcher it derives, and --blocks adds one', () => {
  const dir = project(null);
  const { main } = require('../lib/cli');
  process.env.CLAUDE_PROJECT_DIR = dir;
  const out = [];
  try {
    assert.equal(main(['remember', '--role', 'user', '--rule', 'Never run `prisma migrate reset`', '--because', 'it wipes the shared dev database', '--situation', 'cleaning the db'], (s) => out.push(s)), 0, out.join('\n'));
    assert.equal(main(['remember', '--role', 'user', '--rule', 'Run the tests with pnpm', '--because', 'npm is refused', '--situation', 'tests failed with npm', '--blocks', 'npm test'], (s) => out.push(s)), 0, out.join('\n'));
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
  const md = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
  assert.match(md, /bash:prisma\+migrate\+reset/);
  assert.match(md, /bash:npm\+test/);
});

test('cold start: no git, no CLAUDE.md: every hook runs, nothing throws, the first kept rule creates CLAUDE.md', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-cold-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  process.env.GIT_CEILING_DIRECTORIES = path.dirname(dir);
  try {
    assert.match(context(hookIn(dir, 'SessionStart', { source: 'startup' })), /never-say-it-twice/);
    hookIn(dir, 'UserPromptSubmit', { prompt: 'We always use tabs, because the editor config expects them.' });
    hookIn(dir, 'PreToolUse', { tool_name: 'Bash', tool_input: { command: 'git status' } });
    hookIn(dir, 'PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: 'git status' }, error: 'Exit code 128\nfatal: not a git repository' });
    hookIn(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'git log' }, tool_response: { stdout: '', stderr: '' } });
    hookIn(dir, 'PreToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, 'index.js'), old_string: 'a', new_string: 'b' } });
    hookIn(dir, 'Stop', { last_assistant_message: 'ok' });
    const { main } = require('../lib/cli');
    process.env.CLAUDE_PROJECT_DIR = dir;
    const out = [];
    try {
      assert.equal(main(['remember', '--role', 'user', '--rule', 'Indent with tabs', '--because', 'the shared editor config expects them', '--situation', 'setting up the project'], (s) => out.push(s)), 0, out.join('\n'));
      assert.equal(main(['lint'], (s) => out.push(s)), 0, out.join('\n'));
    } finally { delete process.env.CLAUDE_PROJECT_DIR; }
    assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /Indent with tabs, because/);
    assert.ok(!/at commit/.test(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8')));
  } finally { delete process.env.GIT_CEILING_DIRECTORIES; }
});

test('no state file ever holds a raw command, error text or a prompt quote', () => {
  const dir = project('# x\n\n' + KEPT_LESSON + '\n' + KEPT_RESET + '\n');
  const tok = 'ghp_' + 'B'.repeat(36);
  hookIn(dir, 'UserPromptSubmit', { prompt: `No, that's wrong, the token is ${tok}; we use pnpm test, not npm test.` });
  bash(dir, `npm test -- --token=${tok}`);
  hookIn(dir, 'PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: `npm test -- --token=${tok}` }, error: `Exit code 1\nbad token ${tok}` });
  hookIn(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: `pnpm test -- --token=${tok}` }, tool_response: { stdout: 'ok', stderr: '' } });
  bash(dir, `npx prisma migrate reset --url=${tok}`);
  const d = path.dirname(require('../lib/state').fileFor(dir));
  const all = fs.readdirSync(d).map((f) => fs.readFileSync(path.join(d, f), 'utf8')).join('\n');
  assert.ok(!all.includes(tok));
  assert.ok(!/--token|--url|bad token|that's wrong/.test(all), all);
});

test('derivation handles the ways people phrase a ban', () => {
  const d = (t) => G.derive(t, '/nonexistent');
  assert.deepEqual(d('Files in generated/ come from `pnpm gen`; never edit them by hand').paths, ['generated/**']);
  assert.deepEqual(d('Treat generated/ as read-only: regenerate it with `pnpm gen`').paths, ['generated/**']);
  assert.deepEqual(d('Leave `src/ui/checkout/` untouched until the redesign merges').paths, ['src/ui/checkout/**']);
  assert.deepEqual(d('Do not run prisma migrate reset').bash, [['prisma', 'migrate', 'reset']]);
  assert.deepEqual(d('Use pnpm for every command (tests: `pnpm test`), not npm').bash, [['npm']]);
  assert.deepEqual(d("Don't use moment; use date-fns").bash, [], 'a library is not a command');
  assert.deepEqual(d('In src/api, validate input with Zod and never trust the body').paths, [], 'no edit verb about the folder');
  assert.deepEqual(d('Prices are integers in pence; format them with `formatPrice` from `src/lib/money.ts`.'), { bash: [], paths: [] });
});

test('a conditional line is not a ban: no matcher', () => {
  const d = (t) => G.derive(t, '/nonexistent');
  assert.deepEqual(d('Do not modify src/api without a review from the API owner'), { bash: [], paths: [] });
  assert.deepEqual(d('Never run `pnpm deploy` unless CI is green'), { bash: [], paths: [] });
  assert.deepEqual(d('Leave src/ui/checkout alone until the redesign merges').paths, ['src/ui/checkout/**'], 'an end is still a ban until then');
});
