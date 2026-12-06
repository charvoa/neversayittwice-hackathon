// Audit H-4/H-5: a sweep where no ref a rule depends on moved costs one git call, not one per rule; a merge, a new tag
// or a moved branch still ends the rules it should, at once.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const GIT_ENV = { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' };
Object.assign(process.env, GIT_ENV);
const gitmod = require('../lib/git');
const expiry = require('../lib/expiry');
const lines = require('../lib/lines');

function put(dir, file, text) {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
}
const g = (dir, ...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

// 20 rules: 3 branches with work of their own, a release, commit words, a date and a file.
function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-swc-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-swc-data-'));
  put(dir, 'package.json', JSON.stringify({ name: 'x', version: '1.0.0' }) + '\n');
  put(dir, 'src/a.ts', 'a\n');
  g(dir, 'init', '-q', '-b', 'main'); g(dir, 'add', '-A'); g(dir, 'commit', '-qm', 'skeleton');
  const tips = {};
  for (const b of ['feat-a', 'feat-b', 'feat-c']) {
    g(dir, 'checkout', '-qb', b); put(dir, `src/${b}.ts`, b + '\n'); g(dir, 'add', '-A'); g(dir, 'commit', '-qm', b);
    tips[b] = g(dir, 'rev-parse', '--short=10', 'HEAD');
    g(dir, 'checkout', '-q', 'main');
  }
  const base = { because: 'the team asked for it', role: 'user', date: '2026-12-01', situation: 'set up for the cache test', scope: 'the whole project' };
  const rows = [];
  const kinds = [
    ...['feat-a', 'feat-b', 'feat-c'].map((b) => ({ kind: 'branch_merged', value: b, tip: tips[b] })),
    { kind: 'released', value: 'v2' }, { kind: 'commit_matches', value: 'audit_done' },
    { kind: 'date_after', value: '2999-01-01' }, { kind: 'file_exists', value: 'src/new.ts' },
  ];
  for (let i = 0; i < 20; i++) rows.push(lines.format({ ...base, rule: `Rule number ${i} for the cache test`, id: 'c' + String(i).padStart(5, '0'), ends: kinds[i % kinds.length] }));
  put(dir, 'CLAUDE.md', '# x\n\n## Project memory\n\n' + rows.join('\n') + '\n');
  g(dir, 'add', '-A'); g(dir, 'commit', '-qm', 'rules');
  return dir;
}
function counted(fn) {
  const real = gitmod.run;
  let n = 0;
  gitmod.run = (...a) => { n++; return real(...a); };
  try { const out = fn(); return { n, out }; } finally { gitmod.run = real; }
}
const active = (dir) => (fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8').match(/Rule number \d+/g) || []).length;

test('a second sweep with no ref moved makes one git call; the rules stay', () => {
  const dir = project();
  const st = {};
  const first = counted(() => expiry.sweep(dir, st));
  assert.ok(first.n > 5, `the first sweep checks git (${first.n} calls)`);
  assert.equal(active(dir), 20);
  const again = counted(() => expiry.sweep(dir, st));
  assert.ok(again.n <= 1, `a repeat sweep made ${again.n} git calls`);
  assert.equal(again.out, null);
  assert.equal(active(dir), 20);
});

test('a commit on one feature branch re-checks only the rules on that branch', () => {
  const dir = project();
  const st = {};
  expiry.sweep(dir, st);
  g(dir, 'checkout', '-q', 'feat-b'); put(dir, 'src/more.ts', 'm\n'); g(dir, 'add', '-A'); g(dir, 'commit', '-qm', 'more'); g(dir, 'checkout', '-q', 'main');
  const one = counted(() => expiry.sweep(dir, st));
  const full = counted(() => expiry.sweep(dir, {}));
  assert.ok(one.n < full.n / 2, `incremental ${one.n} git calls vs full ${full.n}`);
  assert.equal(active(dir), 20);
});

test('after the cache: a merge, a tag, a commit message and a new file still end their rules at once', () => {
  const dir = project();
  const st = {};
  expiry.sweep(dir, st);
  expiry.sweep(dir, st);
  g(dir, 'merge', '-q', '--no-ff', '-m', 'Merge branch feat-a', 'feat-a');
  let out = expiry.sweep(dir, st);
  assert.match(out || '', /feat-a branch was merged/);
  assert.equal(active(dir), 20 - 3, 'the three feat-a rules ended');
  g(dir, 'tag', 'v2.0.0');
  out = expiry.sweep(dir, st);
  assert.match(out || '', /tag v2\.0\.0/);
  put(dir, 'src/n.ts', 'n\n'); g(dir, 'add', '-A'); g(dir, 'commit', '-qm', 'audit done for the year');
  out = expiry.sweep(dir, st);
  assert.match(out || '', /mentions audit done/);
  put(dir, 'src/new.ts', 'x\n');
  out = expiry.sweep(dir, st);
  assert.match(out || '', /src\/new\.ts now exists/);
});

test('a branch deleted after a squash merge ends its rule through the cache too', () => {
  const dir = project();
  const st = {};
  expiry.sweep(dir, st);
  g(dir, 'merge', '-q', '--squash', 'feat-c'); g(dir, 'commit', '-qm', 'feat c (#7)'); g(dir, 'branch', '-qD', 'feat-c');
  const out = expiry.sweep(dir, st);
  assert.match(out || '', /feat-c branch was squash-merged/);
});

test('the cache is kept in the state and dropped for rules that are gone', () => {
  const dir = project();
  const st = {};
  expiry.sweep(dir, st);
  assert.ok(st.sweepCache && typeof st.sweepCache === 'object');
  const n = Object.keys(st.sweepCache.rules || {}).length;
  assert.ok(n > 0 && n <= 20);
  g(dir, 'merge', '-q', '--no-ff', '-m', 'Merge branch feat-a', 'feat-a');
  expiry.sweep(dir, st);
  assert.ok(Object.keys(st.sweepCache.rules).length < n, 'the ended rules left the cache');
});

test('a budgeted sweep checks part of the rules, at least one, and the next sweeps finish the job', () => {
  const dir = project();
  const st = {};
  g(dir, 'merge', '-q', '--no-ff', '-m', 'Merge branch feat-c', 'feat-c');
  // feat-c's rules are the third kind: a 1 ms budget reaches them only after a few sweeps.
  let rounds = 0;
  let ended = '';
  while (rounds < 20 && !/feat-c branch was merged/.test(ended)) {
    ended = expiry.sweep(dir, st, { budgetMs: 1 }) || '';
    rounds++;
  }
  assert.match(ended, /feat-c branch was merged/);
  assert.ok(rounds > 1, `the budget cut the first sweep short (took ${rounds} rounds)`);
  assert.equal(active(dir), 20 - 3);
});

test('an unfinished sweep is due again on the next prompt, a finished one waits its minute', () => {
  const dir = project();
  const st = {};
  expiry.sweepIfDue(dir, st, { budgetMs: 1 });
  assert.equal(st.sweepDone, false);
  const c = counted(() => expiry.sweepIfDue(dir, st, { budgetMs: 1 }));
  assert.ok(c.n > 1, 'unfinished: the next prompt sweeps again');
  for (let i = 0; i < 20 && st.sweepDone === false; i++) expiry.sweepIfDue(dir, st, { budgetMs: 1 });
  assert.equal(st.sweepDone, true);
  const d = counted(() => expiry.sweepIfDue(dir, st, { budgetMs: 1 }));
  assert.equal(d.n, 0, 'finished: no sweep within the minute');
});
