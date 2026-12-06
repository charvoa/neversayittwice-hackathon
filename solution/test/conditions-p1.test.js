// P1 (review of 4 Dec): end conditions must not retire a rule on weak evidence: an unreachable branch tip (shallow or
// single-branch clone), a pre-release or another package's tag, a branch with the same last word, no default branch.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const cond = require('../lib/conditions');

Object.assign(process.env, { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' });
const tmp = () => fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-cond1-')));
const git = (dir, ...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
function put(dir, file, text) {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
}
function repo(branch = 'main', version = '1.4.0') {
  const dir = tmp();
  git(dir, 'init', '-q', '-b', branch);
  put(dir, 'package.json', JSON.stringify({ name: '@acme/shop', version }, null, 2) + '\n');
  put(dir, 'a.txt', 'a\n');
  git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'skeleton');
  return dir;
}
const today = () => new Date().toISOString().slice(0, 10);

test('released: a pre-release tag or package version does not count as the release', () => {
  const dir = repo();
  const ends = { kind: 'released', value: 'v2.0.0' };
  git(dir, 'tag', 'v2.0.0-beta.2');
  assert.equal(cond.evaluate(dir, ends, {}).met, false, 'beta tag');
  put(dir, 'package.json', JSON.stringify({ name: '@acme/shop', version: '2.0.0-rc.1' }) + '\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'bump');
  assert.equal(cond.evaluate(dir, ends, {}).met, false, 'rc version');
  put(dir, 'package.json', JSON.stringify({ name: '@acme/shop', version: '2.0.0' }) + '\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'bump');
  assert.equal(cond.evaluate(dir, ends, {}).met, true);
});

test('released: a pre-release target is met by that pre-release or later', () => {
  const dir = repo();
  const ends = { kind: 'released', value: '2.0.0-beta.2' };
  git(dir, 'tag', 'v2.0.0-beta.1');
  assert.equal(cond.evaluate(dir, ends, {}).met, false);
  git(dir, 'tag', 'v2.0.0-beta.10');
  assert.equal(cond.evaluate(dir, ends, {}).met, true);
});

test('released: another package\'s tag in a monorepo does not count; this package\'s does', () => {
  const dir = repo();
  const ends = { kind: 'released', value: '3.0' };
  git(dir, 'tag', '@acme/other@3.1.0');
  git(dir, 'tag', 'docs-v3.2.0');
  assert.equal(cond.evaluate(dir, ends, {}).met, false);
  git(dir, 'tag', '@acme/shop@3.0.1');
  assert.equal(cond.evaluate(dir, ends, {}).met, true);
});

test('branch_merged: only the branch itself or a remote copy of it matches, not other/redesign', () => {
  const dir = repo();
  git(dir, 'checkout', '-qb', 'other/redesign');
  put(dir, 'b.txt', 'b\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'other');
  git(dir, 'checkout', '-q', 'main');
  git(dir, 'merge', '-q', '--no-ff', '-m', 'merge other', 'other/redesign');
  const v = cond.validate(dir, { kind: 'branch_merged', value: 'redesign' });
  assert.equal(v.ok, false, 'there is no branch called redesign');
  assert.match(v.error, /no branch "redesign"/);
});

test('branch_merged: an unreachable recorded tip (single-branch clone) is unknown, not "deleted"', () => {
  const origin = repo();
  git(origin, 'checkout', '-qb', 'redesign');
  put(origin, 'c.txt', 'c\n'); git(origin, 'add', '-A'); git(origin, 'commit', '-qm', 'redesign');
  const tip = git(origin, 'rev-parse', 'HEAD').slice(0, 10);
  git(origin, 'checkout', '-q', 'main');
  const clone = tmp();
  git(clone, 'clone', '-q', '--single-branch', '--branch', 'main', 'file://' + origin, '.');
  const r = cond.evaluate(clone, { kind: 'branch_merged', value: 'redesign', tip }, { since: today() });
  assert.notEqual(r.met, true, r.why);
});

test('branch_merged: with no default branch, the current branch is not used as one', () => {
  const dir = repo('feature-x');
  git(dir, 'checkout', '-qb', 'redesign');
  put(dir, 'd.txt', 'd\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'redesign');
  git(dir, 'checkout', '-q', 'feature-x');
  git(dir, 'merge', '-q', '--no-ff', '-m', 'merge redesign into feature-x', 'redesign');
  const r = cond.evaluate(dir, { kind: 'branch_merged', value: 'redesign' }, { since: today() });
  assert.notEqual(r.met, true, r.why);
});
