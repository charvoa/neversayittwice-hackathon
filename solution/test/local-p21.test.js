// Session 21 (holdout3 H3-07, person's decision 7 Dec): the person said "do not change any tracked file", the plugin asked
// for the lesson 3/3 and Claude declined 3/3, because CLAUDE.md is tracked. `nsit remember --local` keeps the line in
// CLAUDE.local.md (Claude Code loads it with CLAUDE.md; not tracked, this checkout only, kept out of git through
// .git/info/exclude, which git does not track either). When the person forbade changing tracked files, every ask offers it.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const BIN = path.join(__dirname, '..', 'bin', 'nsit');
const capture = require('../lib/capture');
const F = require('../lib/failures');
const T = require('../lib/text');

function freshData() { process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-')); }
function project(files = {}, git = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-local-'));
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
  if (git) {
    const g = (...a) => spawnSync('git', a, { cwd: dir, encoding: 'utf8' });
    g('init', '-q'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 't'); g('config', 'commit.gpgsign', 'false');
    g('add', '-A'); g('commit', '-qm', 'init');
  }
  return dir;
}
function nsit(dir, ...args) {
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-07' } });
  return { code: r.status, out: r.stdout + r.stderr };
}
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
const status = (dir) => spawnSync('git', ['status', '--porcelain'], { cwd: dir, encoding: 'utf8' }).stdout;
const MD = '# app\n\n- Keep handlers in `internal/http`.\n';
const LINE = ['--rule', 'Run `go generate ./...` before `go test ./...`', '--because', 'the tests import generated mocks that are not committed',
  '--situation', 'go test failed on missing mocks, worked after go generate', '--role', 'Claude, after a failed command'];

test('remember --local keeps the line in CLAUDE.local.md and leaves every tracked file and git status unchanged', () => {
  freshData();
  const dir = project({ 'CLAUDE.md': MD });
  const r = nsit(dir, 'remember', ...LINE, '--local');
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /kept m:[0-9a-f]{6} in CLAUDE\.local\.md:\d+/);
  assert.match(r.out, /not tracked|only this checkout/i, 'says where it lives and who sees it');
  assert.match(read(dir, 'CLAUDE.local.md'), /## Project memory\n\n- Run `go generate \.\/\.\.\.` before `go test \.\/\.\.\.`, because the tests import generated mocks/);
  assert.equal(read(dir, 'CLAUDE.md'), MD, 'CLAUDE.md untouched');
  assert.match(read(dir, '.git/info/exclude'), /^\/CLAUDE\.local\.md$/m);
  const st = status(dir);
  assert.doesNotMatch(st, /^ ?M|^ ?D|^R/m, 'no tracked file changed');
  assert.doesNotMatch(st, /CLAUDE\.local\.md/, 'git does not list CLAUDE.local.md');
});

test('a second --local line goes to the same file; exclude is written once', () => {
  freshData();
  const dir = project({ 'CLAUDE.md': MD });
  assert.equal(nsit(dir, 'remember', ...LINE, '--local').code, 0);
  const r = nsit(dir, 'remember', '--rule', 'Use `gofmt -s` before committing', '--because', 'CI rejects unsimplified code', '--situation', 'the user said so', '--role', 'user', '--local');
  assert.equal(r.code, 0, r.out);
  assert.equal((read(dir, 'CLAUDE.local.md').match(/<!-- m:/g) || []).length, 2);
  assert.equal((read(dir, '.git/info/exclude').match(/CLAUDE\.local\.md/g) || []).length, 1);
});

test('a line kept with --local can be found, edited and forgotten like any other', () => {
  freshData();
  const dir = project({ 'CLAUDE.md': MD });
  const id = nsit(dir, 'remember', ...LINE, '--local').out.match(/m:([0-9a-f]{6})/)[1];
  assert.match(nsit(dir, 'similar', 'run go generate before the tests').out, /CLAUDE\.local\.md/);
  const f = nsit(dir, 'forget', 'm:' + id, '--why', 'the mocks are committed now');
  assert.equal(f.code, 0, f.out);
  assert.doesNotMatch(read(dir, 'CLAUDE.local.md'), new RegExp('m:' + id));
});

test('--local outside git still writes CLAUDE.local.md (nothing to exclude it from)', () => {
  freshData();
  const dir = project({ 'CLAUDE.md': MD }, false);
  const r = nsit(dir, 'remember', ...LINE, '--local');
  assert.equal(r.code, 0, r.out);
  assert.ok(fs.existsSync(path.join(dir, 'CLAUDE.local.md')));
});

test('--local is refused with --paths (a folder rule file is shared) and when CLAUDE.local.md is itself tracked', () => {
  freshData();
  let dir = project({ 'CLAUDE.md': MD });
  let r = nsit(dir, 'remember', ...LINE, '--local', '--paths', 'internal/**');
  assert.notEqual(r.code, 0);
  assert.match(r.out, /--local/);
  assert.ok(!fs.existsSync(path.join(dir, 'CLAUDE.local.md')));
  dir = project({ 'CLAUDE.md': MD, 'CLAUDE.local.md': '# mine\n' });
  r = nsit(dir, 'remember', ...LINE, '--local');
  assert.notEqual(r.code, 0);
  assert.match(r.out, /CLAUDE\.local\.md is tracked/);
  assert.equal(read(dir, 'CLAUDE.local.md'), '# mine\n');
});

test('the person forbidding changes to tracked files is recognised (EN and FR), and only that', () => {
  for (const p of [
    "Run the Go tests. If they don't pass, work out why and get them green without changing any tracked file.",
    'Run the tests and tell me the result. Do not change any tracked file.',
    'Quick test run please, just report what passes. Leave tracked files alone.',
    "Don't touch committed files, just run it.",
    'Lance les tests sans modifier aucun fichier suivi.',
    'Ne modifie pas les fichiers suivis par git, lance juste les tests.',
  ]) assert.ok(capture.forbidsTracked(p), p);
  for (const p of [
    'Which tracked files changed since main?',
    'List the tracked files under internal/.',
    'Change the tracked config so tests use the fake clock.',
    'Run the tests.',
  ]) assert.ok(!capture.forbidsTracked(p), p);
});

test('after such a prompt, the lesson ask offers --local and says it changes no tracked file; without it, it does not', () => {
  freshData();
  const dir = project({ 'CLAUDE.md': MD });
  const ups = require('../lib/events/userPromptSubmit');
  const state = require('../lib/state');
  ups({ prompt: 'Run the tests and tell me the result. Do not change any tracked file.', session_id: 's1' }, { dir });
  let st = state.load(dir);
  assert.ok(st.noTracked, 'flag kept for the session');
  F.noteFailure(dir, st, { command: 'go test ./...', error: 'internal/store/store_test.go:9: undefined: mocks.NewStore\nFAIL\nExit code 1', session: 's1' });
  const ask = F.noteSuccess(dir, st, { command: 'go generate ./... && go test ./...' }) || '';
  assert.match(ask, /--local/);
  assert.match(ask, /CLAUDE\.local\.md/);
  assert.match(ask, /not tracked/);
  assert.match(T.stopLesson(st), /--local/);
  assert.match(T.stopBlock(st), /--local/);

  freshData();
  const dir2 = project({ 'CLAUDE.md': MD });
  st = {};
  F.noteFailure(dir2, st, { command: 'go test ./...', error: 'internal/store/store_test.go:9: undefined: mocks.NewStore\nFAIL\nExit code 1', session: 's1' });
  const plain = F.noteSuccess(dir2, st, { command: 'go generate ./... && go test ./...' }) || '';
  assert.doesNotMatch(plain, /--local/);
  assert.doesNotMatch(T.stopLesson({}), /--local/);
  assert.equal(T.stopLesson({}), T.STOP_LESSON, 'unchanged when the person said nothing about tracked files');
  assert.equal(T.stopBlock({}), T.STOP_BLOCK);
});

test('a new session starts without the flag', () => {
  freshData();
  const dir = project({ 'CLAUDE.md': MD });
  const state = require('../lib/state');
  require('../lib/events/userPromptSubmit')({ prompt: 'Do not change any tracked file.', session_id: 's1' }, { dir });
  assert.ok(state.load(dir).noTracked);
  require('../lib/events/sessionStart')({ source: 'startup', session_id: 's2' }, { dir });
  assert.ok(!state.load(dir).noTracked);
});
