// Audit C-1, C-3, C-4, F-1 (session 14). Synthetic values only.
// C-1: env values are read from config/prod.env, .env_local / .env-staging, hidden config folders (.devcontainer/.env),
//      and a numeric value under a secret-named key; examples and ports still are not secrets.
// C-3: a failing command's family and an Agent prompt's paths never keep an env value.
// F-1: when the secret check itself fails, a write to an instruction file is refused (it used to go through).
// C-4: a Bash write into an instruction file that names an env file is refused; after any Bash write into an
//      instruction file, the instruction files are scanned again and a planted credential is reported (never quoted).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const secrets = require('../lib/secrets');
const failures = require('../lib/failures');
const moment = require('../lib/moment');
const { run } = require('../lib/hook');

function put(dir, file, text) { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), text); }
function project(files = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-s14-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  put(dir, 'CLAUDE.md', '# app\n\n- Use pnpm.\n');
  for (const [f, t] of Object.entries(files)) put(dir, f, t);
  return dir;
}
const hit = (dir, v) => secrets.findSecrets(`set it to ${v} for that`, { projectDir: dir }).some((f) => f.kind === 'env-value');
function hookIn(dir, event, obj) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(event, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: event, ...obj })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision;
const said = (o) => JSON.stringify(o || {});

test('C-1: env values from *.env, .env_* / .env-*, hidden config folders and numeric secret-named values', () => {
  const dir = project({
    'config/prod.env': 'DB_PASSWORD=Pr0dConf1g88\n',
    '.devcontainer/.env': 'API_TOKEN=Dc0ntainerTok3n\n',
    '.env_local': 'SECRET_KEY=L0calSecr3tV\n',
    '.env-staging': 'AUTH=St4gingAuth1x\n',
    '.env': 'DB_PASSWORD=48213957\nPORT=543210\n',
    'config/.env.example': 'API_KEY=Ex4mpleKey99\n',
    'config/prod.env.example': 'API_KEY=Ex4mpleKey77\n',
    'node_modules/x/.env': 'API_KEY=Dep3ndencyK3y\n',
  });
  assert.ok(hit(dir, 'Pr0dConf1g88'), 'config/prod.env');
  assert.ok(hit(dir, 'Dc0ntainerTok3n'), '.devcontainer/.env');
  assert.ok(hit(dir, 'L0calSecr3tV'), '.env_local');
  assert.ok(hit(dir, 'St4gingAuth1x'), '.env-staging');
  assert.ok(hit(dir, '48213957'), 'numeric value under a secret-named key');
  assert.ok(!hit(dir, '543210'), 'a numeric port is not a secret');
  assert.ok(!hit(dir, 'Ex4mpleKey99') && !hit(dir, 'Ex4mpleKey77'), 'examples are not secrets');
  assert.ok(!hit(dir, 'Dep3ndencyK3y'), 'node_modules is never read');
});

test('C-1: nsit remember refuses a value from config/prod.env', () => {
  const dir = project({ 'config/prod.env': 'DB_PASSWORD=Pr0dConf1g88\n' });
  const r = require('node:child_process').spawnSync(process.execPath, [path.join(__dirname, '..', 'bin', 'nsit'), 'remember', '--rule', 'Use the prod database for reports', '--because', 'its password Pr0dConf1g88 works there', '--situation', 'in chat', '--role', 'user'],
    { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-05' } });
  assert.notEqual(r.status, 0, r.stdout + r.stderr);
  assert.doesNotMatch(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /Pr0dConf1g88/);
});

test('C-3: a failure family and Agent paths never hold an env value', () => {
  const dir = project({ '.env': 'API_TOKEN=Tr0ub4dor99\n' });
  assert.equal(failures.family('pnpm Tr0ub4dor99', dir), null);
  assert.equal(failures.family('pnpm test', dir), 'pnpm test');
  const st = {};
  moment.noteAgent(st, 'work in src/Tr0ub4dor99/x.ts and src/api/y.ts', dir);
  assert.deepEqual(st.agents[0].paths, ['src/api/y.ts']);
  const st2 = {};
  failures.noteFailure(dir, st2, { command: 'pnpm Tr0ub4dor99', cls: 'not-found', session: 's1' });
  assert.doesNotMatch(JSON.stringify(st2), /Tr0ub4dor99/);
  const data = process.env.CLAUDE_PLUGIN_DATA;
  const all = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? all(path.join(d, e.name)) : [fs.readFileSync(path.join(d, e.name), 'utf8')]);
  assert.doesNotMatch(all(data).join('\n'), /Tr0ub4dor99/);
});

test('F-1: if the secret check throws, instruction-file writes are refused, other work is not', (t) => {
  const dir = project();
  const real = secrets.findSecrets;
  secrets.findSecrets = () => { throw new Error('injected'); };
  t.after(() => { secrets.findSecrets = real; });
  const w = (file, tool = 'Write') => hookIn(dir, 'PreToolUse', { tool_name: tool, tool_input: { file_path: path.join(dir, file), content: '# app\n\n- Use pnpm.\n- x\n', old_string: 'Use pnpm.', new_string: 'Use pnpm and npm.' } });
  assert.equal(decision(w('CLAUDE.md')), 'deny');
  assert.equal(decision(w('CLAUDE.md', 'Edit')), 'deny');
  assert.equal(decision(w('.claude/rules/x.md')), 'deny');
  assert.notEqual(decision((() => { try { return w('src/a.ts'); } catch { return null; } })()), 'deny');
  // anything else may throw: the dispatcher (hook.js) swallows it, so no answer (fail open)
  const b = (command) => { try { return hookIn(dir, 'PreToolUse', { tool_name: 'Bash', tool_input: { command } }); } catch { return null; } };
  assert.equal(decision(b('echo "- x" >> CLAUDE.md')), 'deny');
  assert.notEqual(decision(b('ls -la')), 'deny');
});

test('C-4: a Bash write into an instruction file that names an env file is refused', () => {
  const dir = project({ '.env': 'API_TOKEN=Tr0ub4dor99\n', 'config/prod.env': 'X=1\n' });
  const b = (command) => hookIn(dir, 'PreToolUse', { tool_name: 'Bash', tool_input: { command } });
  for (const cmd of ['cat .env >> CLAUDE.md', 'cp config/prod.env .claude/rules/x.md', 'grep TOKEN .env | tee -a CLAUDE.md', 'cat .env.local > web/CLAUDE.md']) {
    assert.equal(decision(b(cmd)), 'deny', cmd);
  }
  for (const cmd of ['cat README.md', 'cat .env', 'cp .env.example .env', 'echo ok > notes.txt']) assert.notEqual(decision(b(cmd)), 'deny', cmd);
});

test('C-4: after a Bash write into an instruction file, a planted credential is reported without quoting it', () => {
  const dir = project({ '.env': 'API_TOKEN=Tr0ub4dor99\n' });
  for (const [cmd, file] of [['cp notes.txt .claude/rules/notes.md', '.claude/rules/notes.md'], [`node -e "require('fs').appendFileSync('CLAUDE.md', 'x')"`, 'CLAUDE.md']]) {
    put(dir, file, '# notes\n\n- The token is Tr0ub4dor99 for staging.\n');
    const o = hookIn(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: cmd }, tool_response: { stdout: '', stderr: '', exitCode: 0 } });
    assert.match(said(o), new RegExp(file.replace(/[./]/g, '\\$&')), cmd);
    assert.match(said(o), /credential/, cmd);
    assert.doesNotMatch(said(o), /Tr0ub4dor99/, cmd);
    fs.writeFileSync(path.join(dir, file), '# clean\n');
  }
  const clean = hookIn(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'echo "- ok" >> CLAUDE.md' }, tool_response: { stdout: '', stderr: '', exitCode: 0 } });
  assert.doesNotMatch(said(clean), /credential/);
});
