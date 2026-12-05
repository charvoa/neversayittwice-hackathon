// P0 (review of 4 Dec): stale lines are fixed only when the fix is exact or git proves the rename; local binaries,
// package-manager builtins, prose words with a dot and files outside the project are not anchors.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const anchors = require('../lib/anchors');

Object.assign(process.env, { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' });
function put(dir, file, text) {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
}
function git(dir, ...args) { return execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
const pkg = (scripts, extra = {}) => JSON.stringify({ name: 'x', version: '1.0.0', scripts, ...extra }, null, 2) + '\n';
function project(md, files = {}, withGit = true) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-anc0-')));
  put(dir, 'CLAUDE.md', md);
  put(dir, 'package.json', pkg({ test: 'vitest run', build: 'tsc -p .', dev: 'vite' }));
  for (const [f, t] of Object.entries(files)) put(dir, f, t);
  if (withGit) { git(dir, 'init', '-q', '-b', 'main'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'skeleton'); }
  return dir;
}

test('local binaries and package-manager builtins are not scripts: `pnpm tsc --noEmit` is never "fixed" to a script', () => {
  const md = '# app\n\n- Type-check with `pnpm tsc --noEmit`.\n- Lint with `yarn eslint .` and `pnpm vitest --run`.\n' +
    '- Build every package with `pnpm -r build`; filter with `pnpm --filter api test`.\n- Check why a dep is there with `pnpm why react`; approve with `pnpm approve-builds`.\n';
  for (const withGit of [true, false]) {
    const dir = project(md, {}, withGit);
    assert.deepEqual(anchors.stale(dir), [], `git: ${withGit}`);
  }
});

test('a `pnpm X` that git shows was a script and was renamed is still found', () => {
  const dir = project('# app\n\n- Run unit tests with `pnpm test:unit`.\n');
  put(dir, 'package.json', pkg({ 'test:unit': 'vitest run', build: 'tsc -p .' }));
  git(dir, 'commit', '-qam', 'add test:unit');
  put(dir, 'package.json', pkg({ 'test:all': 'vitest run', build: 'tsc -p .' }));
  git(dir, 'commit', '-qam', 'rename test:unit');
  const s = anchors.stale(dir);
  assert.equal(s.length, 1);
  assert.equal(s[0].fix.to, 'pnpm test:all');
});

// Session 14 (audit G-5): a target git never showed is not reported; one git shows was removed is (proof-p14.test.js).
test('a make target that git never showed is not reported as missing', () => {
  const dir = project('# app\n\n- Deploy with `make deploy-prod`.\n', { Makefile: 'deploy:\n\techo deploy\n' });
  assert.deepEqual(anchors.stale(dir), []);
});

test('a nested CLAUDE.md uses the nearest package.json', () => {
  const dir = project('# app\n', {
    'packages/api/package.json': pkg({ lint: 'eslint .', 'db:migrate': 'prisma migrate deploy' }),
    'packages/api/CLAUDE.md': '- Lint with `pnpm run lint` and migrate with `npm run db:migrate`.\n',
  });
  assert.deepEqual(anchors.stale(dir), []);
});

test('words with a dot are not paths unless they have a slash or git knew them', () => {
  const md = '# app\n\n- This is a `Next.js` app; read `README.md` and `CONTRIBUTING.md` first.\n- Secrets go in `.env`, never in git.\n' +
    '- Your editor config is in `~/.config/nvim/init.lua`; hosts in `/etc/hosts`.\n- We use `Vue.js` with `Node.js` 20.\n';
  const dir = project(md);
  assert.deepEqual(anchors.stale(dir), []);
});

test('a file with no slash that git shows was deleted is still found', () => {
  const dir = project('# app\n\n- Write release notes in `CHANGES.md`.\n', { 'CHANGES.md': '# changes\n' });
  git(dir, 'rm', '-q', 'CHANGES.md'); git(dir, 'commit', '-qm', 'drop CHANGES.md');
  const s = anchors.stale(dir);
  assert.equal(s.length, 1);
  assert.match(s[0].fix.why, /deleted at commit/);
});

test('nsit edit refuses a fix of a stale line that still names the missing anchor (HISTORY.md keeps the old name)', () => {
  const { spawnSync } = require('node:child_process');
  const dir = project('# app\n\n- Run unit tests with `npm run test:unit`.\n');
  put(dir, 'package.json', pkg({ 'test:unit': 'vitest run' })); git(dir, 'commit', '-qam', 'add test:unit');
  put(dir, 'package.json', pkg({ test: 'vitest run' })); git(dir, 'commit', '-qam', 'rename test:unit to test');
  const run = (...a) => spawnSync(process.execPath, [path.join(__dirname, '..', 'bin', 'nsit'), ...a], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-04' } });
  const bad = run('edit', 'CLAUDE.md:3', '--rule', 'Run unit tests with `pnpm run test`', '--because', 'the test:unit script was renamed to test', '--role', 'Claude, from the git history', '--situation', 'fixed after a rename', '--why', 'stale');
  assert.equal(bad.status, 2, bad.stdout);
  assert.match(bad.stdout, /test:unit/);
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /npm run test:unit/, 'unchanged');
  const ok = run('edit', 'CLAUDE.md:3', '--rule', 'Run unit tests with `pnpm run test`', '--because', 'the script is called test and the project pins pnpm', '--role', 'Claude, from the git history', '--situation', 'fixed after a rename', '--why', 'stale: test:unit was renamed');
  assert.equal(ok.status, 0, ok.stdout);
});
