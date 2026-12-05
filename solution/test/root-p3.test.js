// Phase 3 (Mono run, 4 Dec): Bash tool commands get no CLAUDE_PROJECT_DIR. After `cd packages/emails`, Claude ran the
// `nsit edit CLAUDE.md:3` that SessionStart printed (a path from the project root), and nsit rewrote line 3 of the
// package's own CLAUDE.md: a line the person wrote. nsit must resolve paths from the project root, wherever it runs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const BIN = path.join(__dirname, '..', 'bin', 'nsit');

function nsit(cwd, ...args) {
  const env = { ...process.env, NSIT_TODAY: '2026-12-04' };
  delete env.CLAUDE_PROJECT_DIR;
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd, encoding: 'utf8', env });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}
const ROOT_MD = '# shop\n\n- Run unit tests with `npm run test:unit`.\n';
const PKG_MD = '# emails\n\n- Check the templates with `pnpm run check:templates`.\n';
const EDIT = ['edit', 'CLAUDE.md:3', '--rule', 'Run unit tests with `pnpm test`', '--because', 'the project uses pnpm', '--role', 'user', '--situation', 'fixed after a rename', '--why', 'stale'];

function mono(git) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-root-')));
  fs.mkdirSync(path.join(dir, 'packages', 'emails'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), ROOT_MD);
  fs.writeFileSync(path.join(dir, 'packages', 'emails', 'CLAUDE.md'), PKG_MD);
  if (git) spawnSync('git', ['init', '-q'], { cwd: dir });
  else fs.mkdirSync(path.join(dir, '.claude', 'memory'), { recursive: true });
  return dir;
}

for (const git of [true, false]) {
  test(`run from a sub-folder (${git ? 'git' : 'no git, the plugin has written here'}): CLAUDE.md:3 is the root file`, () => {
    const dir = mono(git);
    const r = nsit(path.join(dir, 'packages', 'emails'), ...EDIT);
    assert.equal(r.code, 0, r.out);
    assert.equal(fs.readFileSync(path.join(dir, 'packages', 'emails', 'CLAUDE.md'), 'utf8'), PKG_MD, 'the package file is untouched');
    assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /pnpm test/);
    assert.ok(fs.existsSync(path.join(dir, '.claude', 'memory', 'HISTORY.md')), 'HISTORY.md at the root, not in the package');
    assert.ok(!fs.existsSync(path.join(dir, 'packages', 'emails', '.claude')));
  });
}

test('a remember from a sub-folder lands in the root CLAUDE.md', () => {
  const dir = mono(true);
  const r = nsit(path.join(dir, 'packages', 'emails'), 'remember', '--rule', 'Use Zod for API input', '--because', 'it gives the types', '--situation', 'a decision', '--role', 'user');
  assert.equal(r.code, 0, r.out);
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /Zod/);
  assert.equal(fs.readFileSync(path.join(dir, 'packages', 'emails', 'CLAUDE.md'), 'utf8'), PKG_MD);
});

test('no git and nothing written yet: the current folder, never the home folder', () => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-root-')));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), ROOT_MD);
  const r = nsit(dir, ...EDIT);
  assert.equal(r.code, 0, r.out);
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /pnpm test/);
});

test('SessionStart hands its project root to later Bash commands (CLAUDE_ENV_FILE), once, quoted', () => {
  const { run } = require('../lib/hook');
  const dir = mono(false);
  const weird = path.join(dir, "it's here");
  fs.mkdirSync(weird);
  fs.writeFileSync(path.join(weird, 'CLAUDE.md'), ROOT_MD);
  const envFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-env-')), 'env.sh');
  fs.writeFileSync(envFile, 'export OTHER=1\n');
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  process.env.CLAUDE_PROJECT_DIR = weird;
  process.env.CLAUDE_ENV_FILE = envFile;
  try {
    for (const source of ['startup', 'compact']) run('SessionStart', JSON.stringify({ session_id: 's1', cwd: weird, hook_event_name: 'SessionStart', source }));
  } finally { delete process.env.CLAUDE_PROJECT_DIR; delete process.env.CLAUDE_ENV_FILE; }
  const text = fs.readFileSync(envFile, 'utf8');
  assert.match(text, /^export OTHER=1$/m, 'other hooks\' lines are kept');
  assert.equal(text.match(/NSIT_PROJECT_DIR/g).length, 1, text);
  const r = spawnSync('bash', ['-c', '. "$1"; cd "$2/.." && printf %s "$NSIT_PROJECT_DIR"', '_', envFile, weird], { encoding: 'utf8' });
  assert.equal(r.stdout, weird);
  // and nsit uses it over the git top level
  spawnSync('git', ['init', '-q'], { cwd: dir });
  const env = { ...process.env, NSIT_PROJECT_DIR: weird, NSIT_TODAY: '2026-12-04' };
  delete env.CLAUDE_PROJECT_DIR;
  const e = spawnSync(process.execPath, [BIN, ...EDIT], { cwd: path.join(dir, 'packages', 'emails'), encoding: 'utf8', env });
  assert.equal(e.status, 0, e.stderr);
  assert.match(fs.readFileSync(path.join(weird, 'CLAUDE.md'), 'utf8'), /pnpm test/);
  assert.equal(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), ROOT_MD, 'not the git top level');
});
