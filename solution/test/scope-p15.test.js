// Session 15, audit B-2, B-3, B-6.
//   B-2 two scoped rules whose globs share a first folder do not land in one file (the second would load for the
//       first one's folders): a file is reused only when its paths: frontmatter is the same.
//   B-3 remember/similar compare a scoped rule with lines of the same scope: a folder exception to a project rule is
//       not "a contradiction" (and no edit of the project rule is suggested); two rules for one folder that
//       contradict are caught.
//   B-6 `--blocks none` keeps no matcher; an edit that lifts a ban drops the old matcher.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const BIN = path.join(__dirname, '..', 'bin', 'nsit');

function project(md = '# app\n') {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-s15-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  for (const d of ['src/api', 'src/ui', 'db/migrations']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}
function nsit(dir, ...args) {
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-06' } });
  return { code: r.status, out: r.stdout + r.stderr };
}
const P = ['--situation', 'while reviewing', '--role', 'tech lead'];
const rulesFiles = (dir) => { try { return fs.readdirSync(path.join(dir, '.claude/rules/memory')); } catch { return []; } };
const read = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8');

test('B-2: rules for src/api/** and for src/api/**,src/ui/** (same first path) go to two files, each with its own paths', () => {
  const dir = project();
  assert.equal(nsit(dir, 'remember', '--rule', 'Validate request bodies with zod', '--because', 'clients send raw form data', '--paths', 'src/api/**', ...P).code, 0);
  const r = nsit(dir, 'remember', '--rule', 'Share types through the contracts package', '--because', 'api and ui drifted apart twice', '--paths', 'src/api/**,src/ui/**', ...P);
  assert.equal(r.code, 0, r.out);
  const files = rulesFiles(dir);
  assert.equal(files.length, 2, files.join(','));
  const both = files.map((f) => read(dir, '.claude/rules/memory/' + f)).find((t) => /contracts/.test(t));
  assert.match(both, /src\/ui\/\*\*/, 'the second rule loads for src/ui too');
  assert.doesNotMatch(both, /zod/);
});

test('B-2: a second rule for the same paths reuses the file', () => {
  const dir = project();
  nsit(dir, 'remember', '--rule', 'Validate request bodies with zod', '--because', 'clients send raw form data', '--paths', 'src/api/**', ...P);
  nsit(dir, 'remember', '--rule', 'Return errors as problem+json', '--because', 'the gateway parses that format', '--paths', 'src/api/**', ...P);
  assert.equal(rulesFiles(dir).length, 1);
});

test('B-3: a folder exception to a project rule is kept, not refused as a contradiction', () => {
  const dir = project();
  assert.equal(nsit(dir, 'remember', '--rule', 'Never use raw SQL', '--because', 'the ORM keeps queries portable', '--scope', 'the whole project', ...P).code, 0);
  const r = nsit(dir, 'remember', '--rule', 'Use raw SQL in migrations', '--because', 'the ORM cannot express DDL', '--paths', 'db/migrations/**', ...P);
  assert.equal(r.code, 0, r.out);
  assert.match(read(dir, 'CLAUDE.md'), /Never use raw SQL/, 'the project rule is untouched');
});

test('B-3: two rules for the same folder that contradict are caught', () => {
  const dir = project();
  assert.equal(nsit(dir, 'remember', '--rule', 'Use raw SQL in migrations', '--because', 'the ORM cannot express DDL', '--paths', 'db/migrations/**', ...P).code, 0);
  const r = nsit(dir, 'remember', '--rule', 'Never use raw SQL in migrations', '--because', 'it breaks on SQLite', '--paths', 'db/migrations/**', ...P);
  assert.equal(r.code, 3, r.out);
  assert.match(r.out, /contradict/);
});

test('B-3: nsit similar --paths compares within that scope', () => {
  const dir = project();
  nsit(dir, 'remember', '--rule', 'Never use raw SQL', '--because', 'the ORM keeps queries portable', '--scope', 'the whole project', ...P);
  const r = nsit(dir, 'similar', 'Use raw SQL in migrations', '--paths', 'db/migrations/**');
  assert.doesNotMatch(r.out, /\[contradiction\]/, r.out);
});

test('B-6: --blocks none keeps no matcher', () => {
  const dir = project();
  const r = nsit(dir, 'remember', '--rule', 'Prefer small commits', '--because', 'reviews stay quick', '--scope', 'the whole project', '--blocks', 'none', ...P);
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(read(dir, 'CLAUDE.md'), /bash:none/);
});

test('B-6: an edit that lifts a ban drops the old matcher; an edit that keeps the ban keeps it', () => {
  const dir = project();
  const r = nsit(dir, 'remember', '--rule', 'Do not run the seed script', '--because', 'it wipes local data', '--scope', 'the whole project', '--blocks', 'pnpm seed', ...P);
  assert.equal(r.code, 0, r.out);
  const id = /m:([0-9a-z]+)/.exec(r.out)[1];
  assert.match(read(dir, 'CLAUDE.md'), /bash:pnpm\+seed/);
  assert.equal(nsit(dir, 'edit', `m:${id}`, '--rule', 'Do not run the seed script on staging data', '--because', 'it wipes data', ...P, '--why', 'narrowed').code, 0);
  assert.match(read(dir, 'CLAUDE.md'), /bash:pnpm\+seed/, 'still a ban: matcher kept');
  assert.equal(nsit(dir, 'edit', `m:${id}`, '--rule', 'Run the seed script after every reset', '--because', 'tests need the fixtures', ...P, '--why', 'the data is now disposable').code, 0);
  assert.doesNotMatch(read(dir, 'CLAUDE.md'), /bash:pnpm\+seed/, 'ban lifted: matcher dropped');
});
