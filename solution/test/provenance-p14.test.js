// Audit B-5 (session 14): provenance is never invented. A new line needs --role (no "user" default); a reason or
// situation that is filler is refused; a personal name in the role is refused ("user, citing Marie"); an edit
// without --why does not claim "changed by the user"; the lesson prompt passes Claude's own role.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const T = require('../lib/text');

const BIN = path.join(__dirname, '..', 'bin', 'nsit');
function project(md = '# shop\n\n- Run tests with `pnpm test`.\n') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-prov-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}
function nsit(dir, ...args) {
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-05' } });
  return { code: r.status, out: r.stdout + r.stderr };
}
const md = (dir) => fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
const base = ['remember', '--rule', 'Use Zod to validate API input', '--because', 'it gives the TypeScript types for free', '--situation', 'agreed while planning validation'];

test('remember without --role is refused and writes nothing', () => {
  const dir = project();
  const before = md(dir);
  const r = nsit(dir, ...base);
  assert.notEqual(r.code, 0, r.out);
  assert.match(r.out, /--role/);
  assert.equal(md(dir), before);
});

for (const role of ['user', 'user, citing the tech lead', 'Claude, after a failed command', 'Claude, from the git history']) {
  test(`remember with --role "${role}" is kept with that role`, () => {
    const dir = project();
    const r = nsit(dir, ...base, '--role', role);
    assert.equal(r.code, 0, r.out);
    assert.ok(md(dir).includes(`(${role}, 2026-12-05,`), md(dir));
  });
}

for (const role of ['user, citing Marie', 'user, per Dmitri', 'Marie Curie', 'I']) {
  test(`a personal name in --role is refused: "${role}"`, () => {
    const dir = project();
    const r = nsit(dir, ...base, '--role', role);
    assert.notEqual(r.code, 0, r.out);
    assert.match(r.out, /never a personal name/);
  });
}

for (const because of ['the user asked', 'the user said so', 'as requested', 'n/a', 'it is better', 'the team wants it', 'because']) {
  test(`a filler reason is refused: "${because}"`, () => {
    const dir = project();
    const args = base.slice(); args[args.indexOf('--because') + 1] = because;
    const r = nsit(dir, ...args, '--role', 'user');
    assert.notEqual(r.code, 0, r.out);
    assert.match(r.out, /reason/);
  });
}

for (const situation of ['n/a', 'none', 'unknown', '-']) {
  test(`a filler situation is refused: "${situation}"`, () => {
    const dir = project();
    const args = base.slice(); args[args.indexOf('--situation') + 1] = situation;
    assert.notEqual(nsit(dir, ...args, '--role', 'user').code, 0);
  });
}

test('edit of a person\'s own line (no role on it) needs --role; a kept line keeps its role', () => {
  const dir = project();
  const r = nsit(dir, 'edit', 'CLAUDE.md:3', '--rule', 'Run tests with `pnpm test:unit`', '--because', 'the script was renamed', '--situation', 'fixed after a rename');
  assert.notEqual(r.code, 0, r.out);
  assert.match(r.out, /--role/);
  assert.equal(nsit(dir, 'edit', 'CLAUDE.md:3', '--rule', 'Run tests with `pnpm test:unit`', '--because', 'the script was renamed', '--situation', 'fixed after a rename', '--role', 'Claude, from the git history').code, 0);
  const r2 = nsit(dir, 'edit', 'CLAUDE.md:3', '--rule', 'Run unit tests with `pnpm test:unit`', '--because', 'the script was renamed in package.json', '--situation', 'fixed after a rename');
  assert.equal(r2.code, 0, r2.out);
  assert.match(md(dir), /\(Claude, from the git history, 2026-12-05,/);
});

test('an edit without --why does not claim the user changed it', () => {
  const dir = project();
  nsit(dir, 'edit', 'CLAUDE.md:3', '--rule', 'Run tests with `pnpm test:unit`', '--because', 'the script was renamed', '--situation', 'fixed after a rename', '--role', 'Claude, from the git history');
  const hist = fs.readFileSync(path.join(dir, '.claude/memory/HISTORY.md'), 'utf8');
  assert.doesNotMatch(hist, /changed by the user/);
});

test('the lesson prompt names Claude as the role', () => {
  assert.match(T.STOP_LESSON, /--role 'Claude, after a failed command'/);
});
