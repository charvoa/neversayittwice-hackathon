const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const BIN = path.join(__dirname, '..', 'bin', 'nsit');
function project(files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-cli-'));
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
  return dir;
}
function nsit(dir, ...args) {
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-04' } });
  return { code: r.status, out: r.stdout + r.stderr };
}
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
const SANDBOX_MD = '# plantshop\n\n- Run unit tests with `npm run test:unit`.\n- Prices are integers in pence; format them with `formatPrice` from `src/lib/money.ts`.\n';

test('remember writes a full line under Project memory', () => {
  const dir = project({ 'CLAUDE.md': SANDBOX_MD });
  const r = nsit(dir, 'remember', '--rule', 'Use Zod to validate API input', '--because', 'it gives the TypeScript types for free', '--situation', 'agreed while planning validation', '--role', 'user');
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /kept m:[0-9a-f]{6} in CLAUDE\.md:\d+/);
  assert.match(read(dir, 'CLAUDE.md'), /## Project memory\n\n- Use Zod to validate API input, because it gives the TypeScript types for free\. \(user, 2026-12-04, agreed while planning validation; applies to the whole project\) <!-- m:[0-9a-f]{6} -->\n$/);
});

test('remember with --paths writes a scoped rule file', () => {
  const dir = project({ 'CLAUDE.md': SANDBOX_MD, 'src/api/index.js': '' }); // the folder exists (session 22: --paths for a missing folder is refused)
  const r = nsit(dir, 'remember', '--role', 'user', '--rule', 'Return 422 on invalid input', '--because', 'the mobile app expects it', '--situation', 'agreed in chat', '--paths', 'src/api/**');
  assert.equal(r.code, 0, r.out);
  assert.match(read(dir, '.claude/rules/memory/src-api.md'), /paths:\n  - "src\/api\/\*\*"[\s\S]*applies to src\/api\/\*\*\)/);
});

test('remember refuses a missing reason and names what is missing', () => {
  const dir = project({ 'CLAUDE.md': SANDBOX_MD });
  const r = nsit(dir, 'remember', '--role', 'user', '--rule', 'Use Zod', '--situation', 'chat');
  assert.notEqual(r.code, 0);
  assert.match(r.out, /--because/);
  assert.equal(read(dir, 'CLAUDE.md'), SANDBOX_MD);
});

test('remember refuses a secret and never echoes it', () => {
  const dir = project({ 'CLAUDE.md': SANDBOX_MD });
  const pw = 'hunter2-blue-' + 'x9';
  const r = nsit(dir, 'remember', '--role', 'user', '--rule', `Log in to staging with password is ${pw}`, '--because', 'tests need it', '--situation', 'chat');
  assert.notEqual(r.code, 0);
  assert.match(r.out, /credential/i);
  assert.ok(!r.out.includes(pw));
  assert.equal(read(dir, 'CLAUDE.md'), SANDBOX_MD);
});

test('remember refuses when it contradicts a line, and points at nsit edit', () => {
  const dir = project({ 'CLAUDE.md': SANDBOX_MD });
  const r = nsit(dir, 'remember', '--role', 'user', '--rule', 'Use pnpm for everything, not npm', '--because', 'the lockfile is pnpm\'s', '--situation', 'chat');
  assert.equal(r.code, 3, r.out);
  assert.match(r.out, /CLAUDE\.md:3/);
  assert.match(r.out, /nsit edit CLAUDE\.md:3/);
  assert.equal(read(dir, 'CLAUDE.md'), SANDBOX_MD);
});

test('edit replaces the project line in place and writes HISTORY.md; lint is clean after', () => {
  const dir = project({ 'CLAUDE.md': SANDBOX_MD });
  const r = nsit(dir, 'edit', 'CLAUDE.md:3', '--rule', 'Use pnpm for every command (tests: `pnpm test`), not npm', '--because', 'the lockfile is pnpm\'s and npm resolves different versions', '--role', 'user', '--situation', 'the user switched the project to pnpm', '--why', 'the user switched to pnpm');
  assert.equal(r.code, 0, r.out);
  const md = read(dir, 'CLAUDE.md');
  assert.match(md.split('\n')[2], /^- Use pnpm for every command.*m:[0-9a-f]{6}(?: bash:npm)? -->$/);
  assert.doesNotMatch(md, /test:unit/);
  assert.match(read(dir, '.claude/memory/HISTORY.md'), /npm run test:unit/);
  const l = nsit(dir, 'lint');
  assert.equal(l.code, 0, l.out);
});

test('edit of one of our lines keeps its id', () => {
  const dir = project({ 'CLAUDE.md': SANDBOX_MD });
  const id = /m:([0-9a-f]{6})/.exec(nsit(dir, 'remember', '--role', 'user', '--rule', 'Use Zod', '--because', 'typed', '--situation', 'chat').out)[1];
  const r = nsit(dir, 'edit', `m:${id}`, '--rule', 'Use Zod v4', '--because', 'typed', '--situation', 'chat');
  assert.equal(r.code, 0, r.out);
  assert.match(read(dir, 'CLAUDE.md'), new RegExp(`Use Zod v4.*m:${id}`));
});

test('edit without --role keeps the line\'s role; --role changes it', () => {
  const dir = project({ 'CLAUDE.md': SANDBOX_MD });
  const id = /m:([0-9a-f]{6})/.exec(nsit(dir, 'remember', '--rule', 'Use pnpm for the tests', '--because', 'npm fails here', '--situation', 'running the tests', '--role', 'Claude, after a failed command').out)[1];
  assert.equal(nsit(dir, 'edit', `m:${id}`, '--rule', 'Use pnpm for every test run', '--because', 'npm fails here', '--situation', 'running the tests').code, 0);
  assert.match(read(dir, 'CLAUDE.md'), new RegExp(`\\(Claude, after a failed command, .*m:${id}`));
  assert.equal(nsit(dir, 'edit', `m:${id}`, '--rule', 'Use pnpm for every test run', '--because', 'the lockfile is pnpm\'s', '--situation', 'setting up CI', '--role', 'user').code, 0);
  assert.match(read(dir, 'CLAUDE.md'), new RegExp(`\\(user, .*m:${id}`));
});

test('similar lists the contradicting line with its reference', () => {
  const dir = project({ 'CLAUDE.md': SANDBOX_MD });
  const r = nsit(dir, 'similar', 'we use pnpm not npm');
  assert.equal(r.code, 0);
  assert.match(r.out, /contradiction.*CLAUDE\.md:3/);
  const none = nsit(dir, 'similar', 'use Zod for validation');
  assert.match(none.out, /no similar line/);
});

test('forget removes a line and records it', () => {
  const dir = project({ 'CLAUDE.md': SANDBOX_MD });
  const r = nsit(dir, 'forget', 'CLAUDE.md:3', '--why', 'the script no longer exists');
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(read(dir, 'CLAUDE.md'), /test:unit/);
  assert.match(read(dir, '.claude/memory/HISTORY.md'), /ended.*test:unit.*no longer exists/);
});

test('lint fails on a kept line missing its reason, a contradiction, or a secret', () => {
  const bad = project({ 'CLAUDE.md': '# x\n\n- Use pnpm, not npm. <!-- m:a1b2c3 -->\n- Install with `npm install`.\n' });
  const r = nsit(bad, 'lint');
  assert.equal(r.code, 1);
  assert.match(r.out, /m:a1b2c3/);
  assert.match(r.out, /contradiction/);
  const sec = project({ 'CLAUDE.md': '# x\n\n- staging password is hunter2-' + 'blue9\n' });
  const s = nsit(sec, 'lint');
  assert.equal(s.code, 1);
  assert.match(s.out, /credential/);
  assert.ok(!s.out.includes('hunter2'));
});

test('lint passes on the untouched sandbox and on an empty folder', () => {
  assert.equal(nsit(project({ 'CLAUDE.md': SANDBOX_MD }), 'lint').code, 0);
  assert.equal(nsit(project(), 'lint').code, 0);
});

test('no arguments prints usage and exits 2', () => {
  const r = nsit(project(), 'bogus');
  assert.equal(r.code, 2);
  assert.match(r.out, /usage/i);
});
