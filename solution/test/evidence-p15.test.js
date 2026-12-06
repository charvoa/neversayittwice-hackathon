// Session 15, audit G-3, G-2, B-7: weak evidence must not end a rule.
//   G-3 "released": a bare-number tag (2025), an "Unreleased" or "Requires Node 20.1" heading, a label that is only a
//       substring of a tag, an uncommitted bump or a bump only on a feature branch are not a release.
//   G-2 a deleted branch plus any commit on main that happens to use its words is not a squash merge: only a
//       merge-shaped subject (Merge branch 'x', Merge pull request … x, "… (#12)") is.
//   B-7 a new branch with no commits is not "already merged"; commit_matches needs at least two words.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const cond = require('../lib/conditions');

Object.assign(process.env, { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' });
const git = (dir, ...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const put = (dir, f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
const today = () => new Date().toISOString().slice(0, 10);
function repo() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-ev-')));
  git(dir, 'init', '-q', '-b', 'main');
  put(dir, 'package.json', JSON.stringify({ name: 'x', version: '1.4.0' }) + '\n');
  git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'skeleton');
  return dir;
}
const met = (dir, ends) => cond.evaluate(dir, ends, { since: today() }).met;

test('G-3: a bare-number tag is not a release; v2 or 2.0.0 is', () => {
  const dir = repo();
  git(dir, 'tag', '2025');
  assert.equal(met(dir, { kind: 'released', value: 'v2' }), false, 'tag 2025');
  git(dir, 'tag', 'v2');
  assert.equal(met(dir, { kind: 'released', value: 'v2' }), true, 'tag v2');
});

test('G-3: Unreleased and "Requires Node 20.1" headings are not a release; a version heading is', () => {
  const dir = repo();
  const ends = { kind: 'released', value: '2.0' };
  put(dir, 'CHANGELOG.md', '# Changelog\n\n## Unreleased\n\n### Requires Node 20.1\n\n## [1.4.0]\n');
  git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'changelog');
  assert.equal(met(dir, ends), false);
  assert.equal(met(dir, { kind: 'released', value: 'release' }), false, 'label "release" is not in "Unreleased"');
  for (const h of ['## [2.0.0] - 2026-12-04', '## v2.1.0', '## Version 2.0.0', '## Release 2.0']) {
    put(dir, 'CHANGELOG.md', `# Changelog\n\n${h}\n\n## [1.4.0]\n`);
    git(dir, 'commit', '-qam', 'cl ' + h);
    assert.equal(met(dir, ends), true, h);
  }
});

test('G-3: a label matches a whole tag word, not a substring', () => {
  const dir = repo();
  git(dir, 'tag', 'alphabeta-test');
  assert.equal(met(dir, { kind: 'released', value: 'beta' }), false);
  git(dir, 'tag', 'beta');
  assert.equal(met(dir, { kind: 'released', value: 'beta' }), true);
});

test('G-3: an uncommitted bump or a bump on a feature branch is not a release; committed on main it is', () => {
  const dir = repo();
  const ends = { kind: 'released', value: 'v2' };
  put(dir, 'package.json', JSON.stringify({ name: 'x', version: '2.0.0' }) + '\n');
  assert.equal(met(dir, ends), false, 'uncommitted');
  git(dir, 'checkout', '-qb', 'bump');
  git(dir, 'commit', '-qam', 'bump to 2.0.0');
  assert.equal(met(dir, ends), false, 'only on the feature branch (checked out)');
  git(dir, 'checkout', '-q', 'main');
  git(dir, 'merge', '-q', '--ff-only', 'bump');
  assert.equal(met(dir, ends), true, 'on main');
});

test('G-2: a deleted branch and a main commit that only uses its words is not a merge; a merge-shaped subject is', () => {
  const dir = repo();
  git(dir, 'branch', 'redesign');
  const ends = { kind: 'branch_merged', value: 'redesign' };
  git(dir, 'branch', '-D', 'redesign');
  put(dir, 'README.md', 'x\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'Fix redesign typo in readme');
  assert.equal(met(dir, ends), false, 'a commit naming the word');
  put(dir, 'README.md', 'y\n'); git(dir, 'commit', '-qam', 'Redesign the checkout page (#42)');
  assert.equal(met(dir, ends), true, 'a squash-merge subject');
  const d2 = repo();
  put(d2, 'a.txt', 'a\n'); git(d2, 'add', '-A'); git(d2, 'commit', '-qm', "Merge branch 'redesign'");
  assert.equal(met(d2, ends), true, 'a merge subject');
  const d3 = repo();
  put(d3, 'a.txt', 'a\n'); git(d3, 'add', '-A'); git(d3, 'commit', '-qm', 'Merge pull request #7 from someone/redesign');
  assert.equal(met(d3, ends), true, 'a pull request merge subject');
});

test('B-7: a new branch with no commits is accepted and not merged until work on it is merged', () => {
  const dir = repo();
  git(dir, 'branch', 'feat');
  const v = cond.validate(dir, { kind: 'branch_merged', value: 'feat' });
  assert.ok(v.ok, v.error);
  assert.equal(met(dir, v.ends), false, 'no work yet');
  put(dir, 'README.md', 'x\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'main moves on');
  assert.equal(met(dir, v.ends), false, 'main moved, feat still has no work');
  git(dir, 'checkout', '-q', 'feat');
  put(dir, 'f.txt', 'f\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'feat work');
  git(dir, 'checkout', '-q', 'main');
  assert.equal(met(dir, v.ends), false, 'work not merged');
  git(dir, 'merge', '-q', '--no-ff', '-m', 'merge feat', 'feat');
  assert.equal(met(dir, v.ends), true, 'merged');
});

test('B-7: a fresh branch fast-forward merged after work is merged', () => {
  const dir = repo();
  git(dir, 'branch', 'feat');
  const v = cond.validate(dir, { kind: 'branch_merged', value: 'feat' });
  git(dir, 'checkout', '-q', 'feat');
  put(dir, 'f.txt', 'f\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'feat work');
  git(dir, 'checkout', '-q', 'main');
  git(dir, 'merge', '-q', '--ff-only', 'feat');
  assert.equal(met(dir, v.ends), true);
});

test('B-7: the fresh mark round-trips through the line format', () => {
  const lines = require('../lib/lines');
  const dir = repo();
  git(dir, 'branch', 'feat');
  const v = cond.validate(dir, { kind: 'branch_merged', value: 'feat' });
  const text = lines.format({ id: 'abc123', rule: 'Do x', because: 'y', role: 'user', date: today(), situation: 'z', scope: 'the whole project', ends: v.ends });
  assert.deepEqual(cond.endsOf(text), v.ends);
  assert.deepEqual(lines.parse(text).ends, v.ends);
});

test('B-7: commit_matches needs two words; one word in an old line is never met', () => {
  const dir = repo();
  const one = cond.validate(dir, { kind: 'commit_matches', value: 'audit' });
  assert.equal(one.ok, false);
  assert.match(one.error, /two words|2 words/);
  put(dir, 'a.txt', 'a\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'start audit prep');
  assert.notEqual(met(dir, { kind: 'commit_matches', value: 'audit' }), true);
  assert.equal(met(dir, { kind: 'commit_matches', value: 'audit_done' }), false);
  put(dir, 'a.txt', 'b\n'); git(dir, 'commit', '-qam', 'audit done for Q4');
  assert.equal(met(dir, { kind: 'commit_matches', value: 'audit_done' }), true);
});
