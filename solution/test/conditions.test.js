// End conditions, checked against real throwaway git repos (and a folder with no git).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const cond = require('../lib/conditions');
const lines = require('../lib/lines');

const GIT_ENV = { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' };
Object.assign(process.env, GIT_ENV);

function tmp() {
  return fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-cond-')));
}
function git(dir, ...args) {
  return execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}
function put(dir, file, text) {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
}
// main with one commit, a `redesign` branch with two commits of its own, one more commit on main.
function repo() {
  const dir = tmp();
  git(dir, 'init', '-q', '-b', 'main');
  put(dir, 'package.json', JSON.stringify({ name: 'x', version: '1.4.0' }, null, 2) + '\n');
  put(dir, 'src/ui/checkout/page.ts', 'export const h = "Checkout";\n');
  git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'skeleton');
  git(dir, 'checkout', '-qb', 'redesign');
  put(dir, 'src/ui/checkout/page.ts', 'export const h = "Checkout v2";\n'); git(dir, 'commit', '-qam', 'redesign 1');
  put(dir, 'src/ui/checkout/summary.css', '.s{}\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'redesign 2');
  git(dir, 'checkout', '-q', 'main');
  put(dir, 'README.md', 'x\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'readme');
  return dir;
}
const today = () => new Date().toISOString().slice(0, 10);

test('parseSpec reads kind=value and refuses an unknown kind', () => {
  assert.deepEqual(cond.parseSpec('branch_merged=redesign'), { kind: 'branch_merged', value: 'redesign' });
  assert.deepEqual(cond.parseSpec('released=v2'), { kind: 'released', value: 'v2' });
  assert.throws(() => cond.parseSpec('when_pigs_fly=yes'), /kind/);
  assert.throws(() => cond.parseSpec('released'), /kind=value/);
});

test('describe gives a plain-words end for every kind', () => {
  assert.match(cond.describe({ kind: 'branch_merged', value: 'redesign' }), /redesign branch is merged/);
  assert.match(cond.describe({ kind: 'released', value: 'v2' }), /v2 is released/);
  assert.match(cond.describe({ kind: 'date_after', value: '2027-01-01' }), /2027-01-01/);
  assert.match(cond.describe({ kind: 'file_exists', value: 'src/new.ts' }), /src\/new\.ts exists/);
  assert.match(cond.describe({ kind: 'file_absent', value: 'legacy/' }), /legacy\/ is removed/);
});

test('branch_merged: not met while the branch is open, met after a normal merge', () => {
  const dir = repo();
  const v = cond.validate(dir, { kind: 'branch_merged', value: 'redesign' });
  assert.ok(v.ok, v.error);
  assert.match(v.ends.tip, /^[0-9a-f]{7,}$/);
  assert.equal(cond.evaluate(dir, v.ends, { since: today() }).met, false);
  git(dir, 'merge', '--no-ff', '-q', '-m', 'Merge redesign', 'redesign');
  const r = cond.evaluate(dir, v.ends, { since: today() });
  assert.equal(r.met, true);
  assert.match(r.why, /merged/);
});

test('branch_merged: met after a squash merge, branch kept', () => {
  const dir = repo();
  const v = cond.validate(dir, { kind: 'branch_merged', value: 'redesign' });
  git(dir, 'merge', '--squash', '-q', 'redesign'); git(dir, 'commit', '-qm', 'New checkout (#12)');
  const r = cond.evaluate(dir, v.ends, { since: today() });
  assert.equal(r.met, true, r.why);
  assert.match(r.why, /squash/);
});

test('branch_merged: met after a squash merge and the branch deleted', () => {
  const dir = repo();
  const v = cond.validate(dir, { kind: 'branch_merged', value: 'redesign' });
  git(dir, 'merge', '--squash', '-q', 'redesign'); git(dir, 'commit', '-qm', 'Redesign checkout (#12)'); git(dir, 'branch', '-qD', 'redesign');
  assert.equal(cond.evaluate(dir, v.ends, { since: today() }).met, true);
  // Without the recorded tip (an older line, or a hand-written one): the squash commit names the branch.
  assert.equal(cond.evaluate(dir, { kind: 'branch_merged', value: 'redesign' }, { since: today() }).met, true);
});

// Session 14, decision 5b: deleted unmerged is not proof the condition is met; the rule stays and the person is asked.
test('branch_merged: a deleted, never-merged branch keeps the rule and asks the person', () => {
  const dir = repo();
  const v = cond.validate(dir, { kind: 'branch_merged', value: 'redesign' });
  git(dir, 'branch', '-qD', 'redesign');
  const r = cond.evaluate(dir, v.ends, { since: today() });
  assert.notEqual(r.met, true);
  assert.equal(r.ask, true);
  assert.match(r.why, /deleted/);
});

test('branch_merged: validate refuses an unknown branch (listing the real ones) and one already merged', () => {
  const dir = repo();
  const bad = cond.validate(dir, { kind: 'branch_merged', value: 'redsign' });
  assert.equal(bad.ok, false);
  assert.match(bad.error, /redesign/);
  git(dir, 'merge', '--no-ff', '-q', '-m', 'm', 'redesign');
  const done = cond.validate(dir, { kind: 'branch_merged', value: 'redesign' });
  assert.equal(done.ok, false);
  assert.match(done.error, /already/);
});

test('released: a version bump with no tag ends "until v2"; 1.x does not', () => {
  const dir = repo();
  const ends = { kind: 'released', value: 'v2' };
  assert.ok(cond.validate(dir, ends).ok);
  assert.equal(cond.evaluate(dir, ends, {}).met, false);
  put(dir, 'package.json', JSON.stringify({ name: 'x', version: '1.9.0' }) + '\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'bump');
  assert.equal(cond.evaluate(dir, ends, {}).met, false);
  put(dir, 'package.json', JSON.stringify({ name: 'x', version: '2.0.0' }) + '\n');
  assert.equal(cond.evaluate(dir, ends, {}).met, false, 'session 15 (G-3): an uncommitted bump is not a release'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'bump');
  const r = cond.evaluate(dir, ends, {});
  assert.equal(r.met, true);
  assert.match(r.why, /2\.0\.0/);
});

test('released: a tag or a new CHANGELOG heading counts; a dated heading does not', () => {
  const dir = repo();
  const ends = { kind: 'released', value: '2.0' };
  put(dir, 'CHANGELOG.md', '# Changelog\n\n## 2026-12-01\n\n- things\n\n## [1.4.0]\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'bump');
  assert.equal(cond.evaluate(dir, ends, {}).met, false);
  put(dir, 'CHANGELOG.md', '# Changelog\n\n## [2.0.0] - 2026-12-04\n\n## [1.4.0]\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'bump');
  assert.equal(cond.evaluate(dir, ends, {}).met, true);
  fs.rmSync(path.join(dir, 'CHANGELOG.md')); git(dir, 'commit', '-qam', 'rm changelog');
  git(dir, 'tag', 'v2.0.0');
  assert.equal(cond.evaluate(dir, ends, {}).met, true);
});

test('released: validate refuses a version that is already out', () => {
  const dir = repo();
  const r = cond.validate(dir, { kind: 'released', value: '1.2' });
  assert.equal(r.ok, false);
  assert.match(r.error, /already/);
});

test('file_exists, file_absent and date_after', () => {
  const dir = repo();
  assert.equal(cond.evaluate(dir, { kind: 'file_exists', value: 'src/new.ts' }, {}).met, false);
  put(dir, 'src/new.ts', '');
  assert.equal(cond.evaluate(dir, { kind: 'file_exists', value: 'src/new.ts' }, {}).met, true);
  assert.equal(cond.evaluate(dir, { kind: 'file_absent', value: 'src/ui/checkout' }, {}).met, false);
  fs.rmSync(path.join(dir, 'src/ui/checkout'), { recursive: true });
  assert.equal(cond.evaluate(dir, { kind: 'file_absent', value: 'src/ui/checkout' }, {}).met, true);
  assert.equal(cond.evaluate(dir, { kind: 'date_after', value: '2000-01-01' }, {}).met, true);
  assert.equal(cond.evaluate(dir, { kind: 'date_after', value: '2999-01-01' }, {}).met, false);
  assert.equal(cond.validate(dir, { kind: 'date_after', value: 'next week' }).ok, false);
});

test('no git: git-based kinds stay unknown (never met, no throw), file-based kinds still work', () => {
  const dir = tmp();
  process.env.GIT_CEILING_DIRECTORIES = path.dirname(dir);
  try {
    put(dir, 'package.json', JSON.stringify({ version: '2.1.0' }));
    const r = cond.evaluate(dir, { kind: 'branch_merged', value: 'redesign' }, { since: today() });
    assert.equal(r.met, null);
    assert.equal(cond.evaluate(dir, { kind: 'released', value: 'v2' }, {}).met, true);
    assert.ok(cond.validate(dir, { kind: 'branch_merged', value: 'redesign' }).ok, 'no git: accepted, checked by the conversation instead');
  } finally { delete process.env.GIT_CEILING_DIRECTORIES; }
});

test('the end condition and the recorded tip round-trip through the line format', () => {
  const l = { rule: 'Leave src/ui/checkout alone', because: 'the redesign rewrites it', role: 'user', date: '2026-12-04', situation: 'while planning', scope: 'src/ui/checkout/**', id: 'abc123', ends: { kind: 'branch_merged', value: 'redesign', tip: 'deadbee' } };
  const text = lines.format(l);
  assert.match(text, /ends when the redesign branch is merged/);
  assert.match(text, /<!-- m:abc123 ends:branch_merged=redesign tip:deadbee -->$/);
  const p = lines.parse(text);
  assert.deepEqual(p.ends, { kind: 'branch_merged', value: 'redesign', tip: 'deadbee' });
});

test('sweep retires a met rule: line removed, HISTORY.md written, an emptied scoped file removed', () => {
  const dir = repo();
  const v = cond.validate(dir, { kind: 'branch_merged', value: 'redesign' });
  const base = { because: 'the redesign rewrites it', role: 'user', date: today(), situation: 'while planning the sprint' };
  const scoped = lines.format({ ...base, rule: 'Leave src/ui/checkout alone', scope: 'src/ui/checkout/**', id: 'aaa111', ends: v.ends });
  put(dir, '.claude/rules/memory/src-ui-checkout.md', '---\npaths:\n  - "src/ui/checkout/**"\n---\n\n# Rules for src/ui/checkout/**\n\n' + scoped + '\n');
  const keep = lines.format({ ...base, rule: 'Use pnpm', because: 'the lockfile is pnpm', scope: 'the whole project', id: 'bbb222' });
  put(dir, 'CLAUDE.md', '# x\n\n## Project memory\n\n' + keep + '\n');
  assert.equal(cond.sweep(dir).length, 0);
  git(dir, 'merge', '--squash', '-q', 'redesign'); git(dir, 'commit', '-qm', 'Redesign checkout (#12)'); git(dir, 'branch', '-qD', 'redesign');
  const ended = cond.sweep(dir);
  assert.equal(ended.length, 1);
  assert.match(ended[0].visible, /Leave src\/ui\/checkout alone/);
  assert.ok(!fs.existsSync(path.join(dir, '.claude/rules/memory/src-ui-checkout.md')));
  const hist = fs.readFileSync(path.join(dir, '.claude/memory/HISTORY.md'), 'utf8');
  assert.match(hist, /ended in \.claude\/rules\/memory\/src-ui-checkout\.md/);
  assert.match(hist, /redesign branch/);
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /m:bbb222/);
  assert.equal(cond.sweep(dir).length, 0, 'a second sweep finds nothing');
});

test('sweep with 200 rules and no git stays fast', () => {
  const dir = tmp();
  const rows = [];
  for (let i = 0; i < 200; i++) rows.push(lines.format({ rule: `Rule ${i} for things`, because: 'reasons', role: 'user', date: '2026-12-04', situation: 'set up', scope: 'the whole project', id: 'r' + String(i).padStart(5, '0'), ends: i % 2 ? { kind: 'date_after', value: '2999-01-01' } : { kind: 'released', value: 'v9' } }));
  put(dir, 'CLAUDE.md', '# x\n\n## Project memory\n\n' + rows.join('\n') + '\n');
  const t0 = Date.now();
  cond.sweep(dir);
  assert.ok(Date.now() - t0 < 1000, `${Date.now() - t0} ms`);
});
