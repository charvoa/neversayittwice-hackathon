// Audit G-5, G-4, G-1 and decision 5b (session 14): a line is stale, and a branch is merged or gone, only on proof.
// G-5: a script or make target that git never showed is not "no longer exists" (explicit `npm run X` included);
//      one git shows was removed still is.
// G-4: a path renamed twice points to where it is now, never to the middle name.
// G-1: a renamed or copied branch (its tip still on another ref) keeps an until-merged rule.
// 5b:  a branch deleted without being merged keeps the rule, and the person is asked.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const anchors = require('../lib/anchors');
const cond = require('../lib/conditions');

Object.assign(process.env, { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' });
const put = (dir, f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
const git = (dir, ...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const commit = (dir, m) => { git(dir, 'add', '-A'); git(dir, 'commit', '-qm', m); };
const pkg = (scripts) => JSON.stringify({ name: 'x', version: '1.0.0', scripts }, null, 2) + '\n';
function repo(md, files = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-proof-')));
  git(dir, 'init', '-q', '-b', 'main');
  put(dir, 'CLAUDE.md', md);
  put(dir, 'package.json', pkg({ test: 'vitest run' }));
  for (const [f, t] of Object.entries(files)) put(dir, f, t);
  commit(dir, 'skeleton');
  return dir;
}

test('G-5: a script or make target git never showed is not reported', () => {
  const dir = repo('# app\n\n- Run `npm run lint:all` before a PR.\n- Deploy with `make deploy-prod`.\n- Run `pnpm run storybook`.\n', { Makefile: 'deploy:\n\techo deploy\n' });
  assert.deepEqual(anchors.stale(dir).map((s) => s.anchor.raw), []);
});

test('G-5: a make target git shows was removed is reported, with no guessed replacement', () => {
  const dir = repo('# app\n\n- Deploy with `make deploy-prod`.\n', { Makefile: 'deploy:\n\techo deploy\ndeploy-prod:\n\techo prod\n' });
  put(dir, 'Makefile', 'deploy:\n\techo deploy\n'); commit(dir, 'drop deploy-prod');
  const s = anchors.stale(dir);
  assert.equal(s.length, 1);
  assert.equal(s[0].fix.to, null);
  assert.match(s[0].fix.why, /deploy-prod.*removed.*commit [0-9a-f]{7}/);
});

test('G-5: no git: nothing is reported (no proof)', () => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-proof-')));
  put(dir, 'CLAUDE.md', '# app\n\n- Run unit tests with `npm run test:unit`.\n- Deploy with `make deploy-prod`.\n');
  put(dir, 'package.json', pkg({ test: 'node --test' }));
  put(dir, 'Makefile', 'deploy:\n\techo deploy\n');
  assert.deepEqual(anchors.stale(dir), []);
});

test('G-4: a path renamed twice points to its current name', () => {
  const dir = repo('# app\n\n- Prices live in `src/lib/money.ts`.\n', { 'src/lib/money.ts': 'export const a = 1;\n'.repeat(20) });
  fs.mkdirSync(path.join(dir, 'src/core')); git(dir, 'mv', 'src/lib/money.ts', 'src/core/money.ts'); commit(dir, 'move to core');
  fs.mkdirSync(path.join(dir, 'src/domain')); git(dir, 'mv', 'src/core/money.ts', 'src/domain/money.ts'); commit(dir, 'move to domain');
  const s = anchors.stale(dir);
  assert.equal(s.length, 1);
  assert.equal(s[0].fix.to, 'src/domain/money.ts');
});

test('G-4: a path renamed then deleted gets no fix to a missing path', () => {
  const dir = repo('# app\n\n- Prices live in `src/lib/money.ts`.\n', { 'src/lib/money.ts': 'export const a = 1;\n'.repeat(20) });
  fs.mkdirSync(path.join(dir, 'src/core')); git(dir, 'mv', 'src/lib/money.ts', 'src/core/money.ts'); commit(dir, 'move to core');
  git(dir, 'rm', '-q', 'src/core/money.ts'); commit(dir, 'drop money');
  const s = anchors.stale(dir);
  assert.equal(s.length, 1);
  assert.notEqual(s[0].fix.to, 'src/core/money.ts');
  assert.ok(s[0].fix.to == null || fs.existsSync(path.join(dir, s[0].fix.to)), s[0].fix.to);
});

function branchRepo() {
  const dir = repo('# app\n');
  git(dir, 'checkout', '-qb', 'redesign');
  put(dir, 'r.txt', 'redesign work\n'); commit(dir, 'redesign work');
  const tip = git(dir, 'rev-parse', 'HEAD').slice(0, 10);
  git(dir, 'checkout', '-q', 'main');
  put(dir, 'm.txt', 'main work\n'); commit(dir, 'main work');
  return { dir, tip };
}
const today = () => new Date().toISOString().slice(0, 10);

test('G-1: a renamed branch keeps the until-merged rule', () => {
  const { dir, tip } = branchRepo();
  git(dir, 'branch', '-m', 'redesign', 'redesign-v2');
  const r = cond.evaluate(dir, { kind: 'branch_merged', value: 'redesign', tip }, { since: today() });
  assert.notEqual(r.met, true, r.why);
});

test('decision 5b: a branch deleted without being merged keeps the rule and asks the person', () => {
  const { dir, tip } = branchRepo();
  git(dir, 'branch', '-D', 'redesign');
  const r = cond.evaluate(dir, { kind: 'branch_merged', value: 'redesign', tip }, { since: today() });
  assert.notEqual(r.met, true, r.why);
  assert.equal(r.ask, true);
  assert.match(r.why, /deleted without being merged/);
});

test('decision 5b: the sweep keeps the line and says to ask the person, once', () => {
  const { dir, tip } = branchRepo();
  const line = `- Keep the old header until the redesign merges, because it is still live. (user, ${today()}, while planning; applies to the whole project; ends when branch redesign is merged) <!-- m:abc123 ends:branch_merged=redesign tip:${tip} -->`;
  put(dir, 'CLAUDE.md', `# app\n\n## Project memory\n\n${line}\n`);
  git(dir, 'branch', '-D', 'redesign');
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  const expiry = require('../lib/expiry');
  const st = {};
  const text = expiry.sweep(dir, st);
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /m:abc123/, 'line kept');
  assert.match(text || '', /ask the person/i);
  assert.match(text || '', /m:abc123/);
  assert.equal(expiry.sweep(dir, st), null, 'asked once');
});

test('a merged branch that was then deleted still ends the rule', () => {
  const { dir, tip } = branchRepo();
  git(dir, 'merge', '-q', '--no-ff', '-m', 'Merge branch redesign', 'redesign');
  git(dir, 'branch', '-D', 'redesign');
  assert.equal(cond.evaluate(dir, { kind: 'branch_merged', value: 'redesign', tip }, { since: today() }).met, true);
});
