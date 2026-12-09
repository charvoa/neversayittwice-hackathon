// Rules that end: `nsit remember --ends`, and the hooks that retire a met rule themselves.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const BIN = path.join(ROOT, 'bin', 'nsit');
const SHIM = path.join(ROOT, 'bin', 'nsit-hook');
const FIX = path.join(__dirname, 'fixtures', 'hooks');
const GIT_ENV = { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' };
Object.assign(process.env, GIT_ENV);
const TODAY = new Date().toISOString().slice(0, 10);

function put(dir, file, text) {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
}
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
function git(dir, ...args) { return execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
function repo({ withGit = true } = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-exp-')));
  put(dir, 'CLAUDE.md', '# plantshop\n\n- Prices are integers in pence.\n');
  put(dir, 'package.json', JSON.stringify({ name: 'x', version: '1.4.0' }, null, 2) + '\n');
  put(dir, 'src/ui/checkout/page.ts', 'export const h = "Checkout";\n');
  if (!withGit) return dir;
  git(dir, 'init', '-q', '-b', 'main'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'skeleton');
  git(dir, 'checkout', '-qb', 'redesign');
  put(dir, 'src/ui/checkout/page.ts', 'export const h = "Checkout v2";\n'); git(dir, 'commit', '-qam', 'redesign');
  git(dir, 'checkout', '-q', 'main');
  return dir;
}
function nsit(dir, ...args) {
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir } });
  return { code: r.status, out: r.stdout + r.stderr };
}
function hook(event, input, dir, data) {
  const r = spawnSync('sh', [SHIM, event], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, CLAUDE_PLUGIN_DATA: data, CLAUDE_PLUGIN_ROOT: ROOT } });
  return { code: r.status, json: r.stdout.trim() ? JSON.parse(r.stdout) : null };
}
function fixture(name, dir, patch = {}) {
  const obj = JSON.parse(fs.readFileSync(path.join(FIX, name + '.json'), 'utf8').split('/home/user/project').join(dir));
  for (const [k, v] of Object.entries(patch)) obj[k] = k === 'tool_input' ? { ...obj.tool_input, ...v } : v;
  return obj;
}
const ctx = (r) => (r.json && r.json.hookSpecificOutput && r.json.hookSpecificOutput.additionalContext) || '';
const data = () => fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
const LEAVE = ['remember', '--role', 'user', '--rule', 'Leave src/ui/checkout alone', '--because', 'the redesign rewrites that page and we would get conflicts', '--situation', 'asked while the redesign is in progress', '--paths', 'src/ui/checkout/**', '--ends', 'branch_merged=redesign'];
function squashAndDelete(dir) {
  git(dir, 'merge', '--squash', '-q', 'redesign'); git(dir, 'commit', '-qm', 'Redesign checkout (#12)'); git(dir, 'branch', '-qD', 'redesign');
}

test('remember --ends writes the end in words and in the comment, with the branch tip', () => {
  const dir = repo();
  const r = nsit(dir, ...LEAVE);
  assert.equal(r.code, 0, r.out);
  const t = read(dir, '.claude/rules/memory/src-ui-checkout.md');
  assert.match(t, /; ends when the redesign branch is merged\) <!-- m:[0-9a-f]{6} ends:branch_merged=redesign tip:[0-9a-f]{7,}(?: path:src\/ui\/checkout\/\*\*)? -->/);
  assert.match(r.out, /ends when the redesign branch is merged/);
});

test('remember --ends refuses an unknown kind, an unknown branch and a condition already true', () => {
  const dir = repo();
  const base = LEAVE.slice(0, -2);
  assert.equal(nsit(dir, ...base, '--ends', 'pigs_fly=yes').code, 2);
  const nb = nsit(dir, ...base, '--ends', 'branch_merged=redsign');
  assert.equal(nb.code, 2);
  assert.match(nb.out, /redesign/);
  const old = nsit(dir, ...base, '--ends', 'released=1.0');
  assert.equal(old.code, 2);
  assert.match(old.out, /already/);
  assert.ok(!fs.existsSync(path.join(dir, '.claude/rules/memory/src-ui-checkout.md')));
});

test('edit keeps the end condition of the line it replaces unless told otherwise', () => {
  const dir = repo();
  const id = /m:([0-9a-f]{6})/.exec(nsit(dir, ...LEAVE).out)[1];
  const r = nsit(dir, 'edit', `m:${id}`, '--rule', 'Leave src/ui/checkout and its styles alone', '--because', 'the redesign rewrites them', '--situation', 'widened to the styles', '--why', 'covers the css too');
  assert.equal(r.code, 0, r.out);
  assert.match(read(dir, '.claude/rules/memory/src-ui-checkout.md'), /and its styles alone[^\n]*ends:branch_merged=redesign tip:/);
});

test('SessionStart retires a rule whose branch was squash-merged and deleted, and says so once', () => {
  const dir = repo();
  const d = data();
  nsit(dir, ...LEAVE);
  const before = hook('SessionStart', fixture('session-start', dir), dir, d);
  assert.doesNotMatch(ctx(before), /ended/);
  squashAndDelete(dir);
  const r = hook('SessionStart', fixture('session-start', dir), dir, d);
  assert.match(ctx(r), /nsit similar/, 'the standing line is still there');
  assert.match(ctx(r), /ended[\s\S]*Leave src\/ui\/checkout alone[\s\S]*squash-merged/);
  assert.match(ctx(r), /HISTORY\.md/);
  assert.ok(!fs.existsSync(path.join(dir, '.claude/rules/memory/src-ui-checkout.md')));
  assert.match(read(dir, '.claude/memory/HISTORY.md'), /ended in \.claude\/rules\/memory\/src-ui-checkout\.md: "Leave src\/ui\/checkout alone[^\n]*Why: its end condition was met: the redesign branch was squash-merged/);
  assert.doesNotMatch(ctx(hook('SessionStart', fixture('session-start', dir), dir, d)), /ended/);
});

test('a git command run by Claude triggers the check at once (PostToolUse)', () => {
  const dir = repo();
  const d = data();
  nsit(dir, ...LEAVE);
  squashAndDelete(dir);
  const other = hook('PostToolUse', fixture('post-bash-subagent', dir, { tool_input: { command: 'ls src' }, agent_id: undefined }), dir, d);
  assert.doesNotMatch(ctx(other), /ended/);
  const r = hook('PostToolUse', fixture('post-bash-subagent', dir, { tool_input: { command: 'git branch -D redesign' }, agent_id: undefined }), dir, d);
  assert.match(ctx(r), /ended[\s\S]*Leave src\/ui\/checkout alone/);
});

test('a prompt triggers the check, at most once a minute', () => {
  const dir = repo();
  const d = data();
  nsit(dir, ...LEAVE.slice(0, -2), '--ends', 'released=v2');
  const p = (text) => hook('UserPromptSubmit', fixture('user-prompt-submit', dir, { prompt: text }), dir, d);
  assert.doesNotMatch(ctx(p('What does the checkout page show?')), /ended/);
  put(dir, 'package.json', JSON.stringify({ name: 'x', version: '2.0.0' }) + '\n'); git(dir, 'commit', '-qam', 'bump to 2.0.0'); // session 15 (G-3): committed on main
  // Session 22 (the video take): a commit made outside Claude's tools moved git, so the next prompt checks at once
  // instead of waiting out the 60 s (it used to say 'cached for 60 s' here).
  assert.match(ctx(p('And the product card?')), /ended[\s\S]*package\.json is at version 2\.0\.0/);
});

test('with git unmoved, a prompt checks at most once a minute', () => {
  const dir = repo();
  const d = data();
  nsit(dir, ...LEAVE.slice(0, -2), '--ends', 'released=v2');
  const p = (text) => hook('UserPromptSubmit', fixture('user-prompt-submit', dir, { prompt: text }), dir, d);
  p('What does the checkout page show?');
  const st = path.join(d, fs.readdirSync(d)[0], 'state.json');
  const at = JSON.parse(fs.readFileSync(st, 'utf8')).sweptAt;
  p('And the product card?');
  assert.equal(JSON.parse(fs.readFileSync(st, 'utf8')).sweptAt, at, 'no second sweep within 60 s');
  const s = JSON.parse(fs.readFileSync(st, 'utf8'));
  s.sweptAt = Date.now() - 61000;
  fs.writeFileSync(st, JSON.stringify(s));
  p('And now?');
  assert.ok(JSON.parse(fs.readFileSync(st, 'utf8')).sweptAt > at, 'swept again after 60 s');
});

test('"we merged the redesign" with no git to check: Claude is asked to confirm and retire the rule', () => {
  const dir = repo({ withGit: false });
  const d = data();
  const r0 = nsit(dir, ...LEAVE);
  assert.equal(r0.code, 0, r0.out);
  const id = /m:([0-9a-f]{6})/.exec(r0.out)[1];
  const r = hook('UserPromptSubmit', fixture('user-prompt-submit', dir, { prompt: 'Good news: we merged the redesign this morning.' }), dir, d);
  assert.match(ctx(r), new RegExp(`m:${id}`));
  assert.match(ctx(r), /nsit forget m:[0-9a-f]{6} --why/);
  const quiet = hook('UserPromptSubmit', fixture('user-prompt-submit', dir, { prompt: 'We merged the pricing fix this morning.' }), dir, d);
  assert.doesNotMatch(ctx(quiet), /nsit forget/);
});

test('"until we ship v2" in a prompt asks for the rule with its end condition', () => {
  const dir = repo();
  const r = hook('UserPromptSubmit', fixture('user-prompt-submit', dir, { prompt: 'Until we ship v2, keep the old v1 response shape in src/api/products.ts unchanged.' }), dir, data());
  assert.match(ctx(r), /--ends/);
});
