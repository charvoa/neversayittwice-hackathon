// Audit S-6 follow-up: the stale-line fix offers a real reason, not a placeholder Claude fills by restating the command
// (the grader read "because the script is named test" as circular). A kept line keeps its own reason.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
Object.assign(process.env, { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' });
const anchors = require('../lib/anchors');
const lines = require('../lib/lines');

function put(dir, file, text) { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), text); }
const git = (dir, ...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const pkg = (scripts, extra = {}) => JSON.stringify({ name: 'x', version: '1.0.0', scripts, ...extra }, null, 2) + '\n';
function project(md) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-sw-')));
  put(dir, 'CLAUDE.md', md);
  put(dir, 'package.json', pkg({ 'test:unit': 'node --test' }));
  git(dir, 'init', '-q', '-b', 'main'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'skeleton');
  return dir;
}
const because = (t) => (/--because "([^"]*)"/.exec(t) || [])[1];

test('a person\'s line with no reason: the fix offers the reason the line changed, without the old name', () => {
  const dir = project('# x\n\n- Run unit tests with `npm run test:unit`.\n');
  put(dir, 'package.json', pkg({ test: 'node --test' })); git(dir, 'commit', '-qam', 'Rename the script');
  const b = because(anchors.staleText(dir));
  assert.ok(b, 'a --because is offered');
  assert.doesNotMatch(b, /^</, 'not a placeholder');
  assert.doesNotMatch(b, /test:unit/, 'the old name stays in HISTORY.md only');
  // Session 19 (approved): the reason says what holds now; the grader read "the old name no longer exists, so the old
  // command fails" as circular (proxy 20261206T175014: 4 of 118 lines failed, all this template).
  assert.match(b, /renamed to `test` in package\.json/);
  assert.doesNotMatch(b, /no longer exists|old command fails|old name/);
});

test('the package manager switch is part of the reason', () => {
  const dir = project('# x\n\n- Run unit tests with `npm run test:unit`.\n');
  put(dir, 'package.json', pkg({ test: 'node --test' }, { packageManager: 'pnpm@9.0.0' })); git(dir, 'commit', '-qam', 'Rename, pnpm');
  const b = because(anchors.staleText(dir));
  assert.match(b, /renamed to `test` in package\.json/);
  assert.match(b, /pnpm is the package manager package\.json declares/);
  assert.doesNotMatch(b, /no longer exists|old command fails/);
});

test('a moved folder gets a reason that says where it went; a removed script or make target gets no reworded line', () => {
  let dir = project('# x\n\n- Run unit tests with `npm run test:unit`.\n');
  put(dir, 'package.json', pkg({ lint: 'eslint .' })); git(dir, 'commit', '-qam', 'Drop the unit script');
  assert.equal(because(anchors.staleText(dir)), undefined, 'nothing replaced it: Claude asks the person');

  dir = project('# x\n\n- Keep fixtures in `test/fixtures/`.\n');
  put(dir, 'test/fixtures/a.json', '{}\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'fixtures');
  git(dir, 'mv', 'test/fixtures', 'test/data'); git(dir, 'commit', '-qm', 'move fixtures');
  const b = because(anchors.staleText(dir));
  assert.ok(b, 'a --because is offered');
  assert.match(b, /moved to `test\/data` in the git history/);
  assert.doesNotMatch(b, /no longer exists|points at nothing|fixtures/);
});

test('a kept line keeps its own reason', () => {
  const line = lines.format({ rule: 'Run unit tests with `npm run test:unit`', because: 'CI runs the same command', role: 'tech lead', date: '2026-12-01', situation: 'set up of the CI', scope: 'the whole project', id: 'k00001' });
  const dir = project('# x\n\n## Project memory\n\n' + line + '\n');
  put(dir, 'package.json', pkg({ test: 'node --test' })); git(dir, 'commit', '-qam', 'Rename the script');
  assert.equal(because(anchors.staleText(dir)), 'CI runs the same command');
});

// Fresh-eyes F1: a new name that contains the old one (seed -> db:seed) is not the old name; the suggested fix works.
test('the suggested fix is accepted when the new name contains the old one', () => {
  const { spawnSync } = require('node:child_process');
  const dir = project('# x\n\n- Seed local data with `pnpm run seed` before running the app.\n');
  put(dir, 'package.json', pkg({ seed: 'node s.js' })); git(dir, 'commit', '-qam', 'seed');
  put(dir, 'package.json', pkg({ 'db:seed': 'node s.js' })); git(dir, 'commit', '-qam', 'rename seed');
  const t = anchors.staleText(dir);
  const cmd = /`(nsit edit [^\n]*)`$/m.exec(t)[1];
  const r = spawnSync('sh', ['-c', cmd.replace(/^nsit/, JSON.stringify(process.execPath) + ' ' + JSON.stringify(path.join(__dirname, '..', 'bin', 'nsit')))], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir } });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /pnpm run db:seed/);
  assert.equal(anchors.stale(dir).length, 0);
});
