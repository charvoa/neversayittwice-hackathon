// Session 11: a path is stale only when git proves it existed and was removed or renamed (0 of 90 path findings on
// five real repos were true). Model strings, org/repo names, Tailwind variants and never-tracked paths are silent.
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
function project(md, files = {}, withGit = true) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-anc6-')));
  put(dir, 'CLAUDE.md', md);
  put(dir, 'src/app.ts', 'x\n');
  put(dir, 'docs/guide.md', 'x\n');
  for (const [f, t] of Object.entries(files)) put(dir, f, t);
  if (withGit) { git(dir, 'init', '-q', '-b', 'main'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'skeleton'); }
  return dir;
}

test('a path git never had is not stale (plans, examples, files the line asks to create)', () => {
  const md = '# app\n\n- Put new handlers in `src/handlers/<name>.ts`, e.g. `src/handlers/orders.ts`.\n' +
    '- Write the plan to `docs/plans/next.md` before coding.\n- Logs go to src/logs/app.log at runtime.\n';
  for (const withGit of [true, false]) assert.deepEqual(anchors.stale(project(md, {}, withGit)), [], `git: ${withGit}`);
});

test('model names, org/repo, Tailwind variants and N/A are never paths to fix', () => {
  const md = '# app\n\n- Default model: `anthropic/claude-sonnet:latest`; fallback `openai/gpt-4o`.\n' +
    '- Upstream is `vercel/next.js`; issues at docs/issues.\n- Use `group/item` hover variants.\n- Owner: N/A for src/x.\n';
  assert.deepEqual(anchors.stale(project(md)), []);
});

test('a deleted path that is now git-ignored is not stale (it became a build output)', () => {
  const dir = project('# app\n\n- The bundle is `dist/app.js`.\n', { 'dist/app.js': 'x\n' });
  git(dir, 'rm', '-q', '--cached', 'dist/app.js'); put(dir, '.gitignore', 'dist/\n');
  fs.rmSync(path.join(dir, 'dist'), { recursive: true });
  git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'dist is generated');
  assert.deepEqual(anchors.stale(dir), []);
});

test('a deleted file named relative to a nested CLAUDE.md is still found', () => {
  const dir = project('# app\n', { 'src/lib/CLAUDE.md': '- Old helpers are in `legacy.ts`.\n', 'src/lib/legacy.ts': 'x\n' });
  git(dir, 'rm', '-q', 'src/lib/legacy.ts'); git(dir, 'commit', '-qm', 'drop legacy');
  const s = anchors.stale(dir);
  assert.equal(s.length, 1);
  assert.equal(s[0].file, 'src/lib/CLAUDE.md');
  assert.match(s[0].fix.why, /deleted at commit/);
});

test('a deleted folder is found', () => {
  const dir = project('# app\n\n- Fixtures live in `test/fixtures/`.\n', { 'test/fixtures/a.json': '{}\n', 'test/x.test.ts': 'x\n' });
  git(dir, 'rm', '-rq', 'test/fixtures'); git(dir, 'commit', '-qm', 'drop fixtures');
  const s = anchors.stale(dir);
  assert.equal(s.length, 1);
  assert.equal(s[0].anchor.name, 'test/fixtures/');
});

test('300 never-tracked paths cost two git calls at most, not 300', () => {
  const rows = [];
  for (let i = 0; i < 300; i++) rows.push(`- Rule ${i}: see \`src/gen/file${i}.ts\` and docs/old${i}.md.`);
  const dir = project('# x\n\n' + rows.join('\n') + '\n');
  // The title's claim, counted (audit D-15); the time bar only catches a runaway.
  const gm = require('../lib/git');
  const real = gm.run;
  let calls = 0;
  gm.run = (...a) => { calls++; return real(...a); };
  const t0 = Date.now();
  try { assert.deepEqual(anchors.stale(dir), []); } finally { gm.run = real; }
  assert.ok(calls <= 2, `${calls} git calls for 300 paths`);
  assert.ok(Date.now() - t0 < 3000, `${Date.now() - t0} ms`);
});

test('a path outside the repo (../x.md) does not hide the proof for the other lines', () => {
  const dir = project('# app\n\n- See `../shared/notes.md` for history.\n- Old fixtures: `docs/old.md`.\n', { 'docs/old.md': 'x\n', 'docs/CLAUDE.md': '- Read `../README.md`.\n' });
  git(dir, 'rm', '-q', 'docs/old.md'); git(dir, 'commit', '-qm', 'drop old');
  const s = anchors.stale(dir);
  assert.deepEqual(s.map((x) => x.anchor.name), ['docs/old.md']);
});

test('a line that bans a path is satisfied by its absence: not stale; "never edit X" with X gone still is', () => {
  const md = '# app\n\n- Keep docs flat. Do not add `docs/capabilities/` or `docs/experimental/` subfolders.\n' +
    '- Never put code back in src/legacy/ again.\n- Never edit `src/gen/client.ts` by hand.\n';
  const dir = project(md, { 'docs/capabilities/a.md': 'x\n', 'src/legacy/a.ts': 'x\n', 'src/gen/client.ts': 'x\n' });
  git(dir, 'rm', '-rq', 'docs/capabilities', 'src/legacy', 'src/gen'); git(dir, 'commit', '-qm', 'flatten');
  assert.deepEqual(anchors.stale(dir).map((x) => x.anchor.name), ['src/gen/client.ts']);
});
