// Anchors (what an instruction line points at) and the rename finder for stale lines.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');
const anchors = require('../lib/anchors');

Object.assign(process.env, { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' });
const ROOT = path.join(__dirname, '..');

function put(dir, file, text) {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
}
function git(dir, ...args) { return execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
const pkg = (scripts) => JSON.stringify({ name: 'x', version: '1.0.0', scripts }, null, 2) + '\n';
const MD = '# plantshop\n\n- Run unit tests with `npm run test:unit`.\n- Prices are integers in pence; format them with `formatPrice` from `src/lib/money.ts`.\n';
function project({ withGit = true } = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-anc-')));
  put(dir, 'CLAUDE.md', MD);
  put(dir, 'src/lib/money.ts', 'export const x = 1;\n');
  put(dir, 'package.json', pkg({ 'test:unit': 'node --test', build: 'node build.mjs' }));
  if (withGit) { git(dir, 'init', '-q', '-b', 'main'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'skeleton'); }
  return dir;
}
function renameScript(dir) {
  put(dir, 'package.json', pkg({ test: 'node --test', build: 'node build.mjs' }));
  git(dir, 'commit', '-qam', 'Rename the test:unit script to test');
}

test('extract finds scripts, make targets and paths, and skips prose, URLs and globs', () => {
  const a = anchors.extract('Run `npm run test:unit`, then `pnpm build` and `make deploy`; see `src/lib/money.ts` and docs/guide.md.');
  assert.deepEqual(a.filter((x) => x.kind === 'script').map((x) => x.name), ['test:unit', 'build']);
  assert.deepEqual(a.filter((x) => x.kind === 'make').map((x) => x.name), ['deploy']);
  assert.deepEqual(a.filter((x) => x.kind === 'path').map((x) => x.name).sort(), ['docs/guide.md', 'src/lib/money.ts']);
  assert.deepEqual(anchors.extract('Use `pnpm install` and `npm test`.').map((x) => x.name), ['test']);
  assert.deepEqual(anchors.extract('Input and/or output, see https://example.com/a/b.html and `src/api/**`.'), []);
});

test('no stale line when every anchor exists', () => {
  const dir = project();
  put(dir, 'CLAUDE.md', MD.replace('test:unit', 'build'));
  assert.deepEqual(anchors.stale(dir), []);
});

test('a renamed package script: the line, the missing anchor and its replacement from git', () => {
  const dir = project();
  renameScript(dir);
  const s = anchors.stale(dir);
  assert.equal(s.length, 1);
  assert.equal(s[0].file, 'CLAUDE.md');
  assert.equal(s[0].line, 3);
  assert.equal(s[0].anchor.raw, 'npm run test:unit');
  assert.equal(s[0].fix.to, 'npm run test');
  assert.match(s[0].fix.why, /test:unit script was renamed to test at commit [0-9a-f]{7}/);
  assert.equal(s[0].fix.text, '- Run unit tests with `npm run test`.');
});

// Session 14 (audit G-5): with no git there is no proof the script was ever there, so nothing is reported.
test('no git: a missing script is not reported (no proof it ever existed)', () => {
  const dir = project({ withGit: false });
  put(dir, 'package.json', pkg({ test: 'node --test' }));
  assert.deepEqual(anchors.stale(dir), []);
});

test('a renamed and a deleted path are found through git', () => {
  const dir = project();
  put(dir, 'CLAUDE.md', MD + '- Old prices live in `src/lib/legacy.ts`.\n');
  put(dir, 'src/lib/legacy.ts', 'x\n'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'legacy');
  git(dir, 'mv', 'src/lib/money.ts', 'src/lib/price.ts'); git(dir, 'rm', '-q', 'src/lib/legacy.ts'); git(dir, 'commit', '-qm', 'move money to price, drop legacy');
  const s = anchors.stale(dir);
  const moved = s.find((x) => x.anchor.name === 'src/lib/money.ts');
  assert.equal(moved.fix.to, 'src/lib/price.ts');
  assert.match(moved.fix.why, /renamed to src\/lib\/price\.ts/);
  const gone = s.find((x) => x.anchor.name === 'src/lib/legacy.ts');
  assert.equal(gone.fix.to, null);
  assert.match(gone.fix.why, /deleted at commit [0-9a-f]{7}/);
});

test('a nested CLAUDE.md may name paths relative to its own folder', () => {
  const dir = project();
  put(dir, 'src/lib/CLAUDE.md', '- Keep `money.ts` free of UI code.\n');
  assert.deepEqual(anchors.stale(dir).filter((x) => x.file === 'src/lib/CLAUDE.md'), []);
});

test('SessionStart names the stale line, its replacement and the nsit edit to run', () => {
  const dir = project();
  renameScript(dir);
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  const r = spawnSync('sh', [path.join(ROOT, 'bin', 'nsit-hook'), 'SessionStart'], {
    input: JSON.stringify({ session_id: 's', cwd: dir, hook_event_name: 'SessionStart', source: 'startup' }), encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: dir, CLAUDE_PLUGIN_DATA: data, CLAUDE_PLUGIN_ROOT: ROOT },
  });
  const c = JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
  assert.match(c, /CLAUDE\.md:3 is out of date/);
  assert.match(c, /`npm run test:unit` should read `npm run test`/);
  assert.match(c, /nsit edit CLAUDE\.md:3 --rule 'Run unit tests with `npm run test`'/);
  const cmd = /`nsit edit CLAUDE\.md:3 ([^\n]*)`/.exec(c)[1];
  assert.doesNotMatch(cmd.replace(/--why (?:"[^"]*"|'[^']*')/, ''), /test:unit/, 'the new line must not repeat the old name (HISTORY.md keeps it)');
  // Who: the person never said this line; Claude fixed it from the git history. One commit per line (the format adds it).
  assert.match(cmd, /--role 'Claude, from the git history'/);
  assert.doesNotMatch(/--situation '([^']*)'/.exec(cmd)[1], /commit/);
});

test('stale check with 200 lines stays fast', () => {
  const dir = project();
  const rows = [];
  for (let i = 0; i < 200; i++) rows.push(`- Rule ${i}: see \`src/lib/money.ts\` and run \`npm run build\`.`);
  put(dir, 'CLAUDE.md', '# x\n\n' + rows.join('\n') + '\n');
  // Gated on git calls (audit D-15: the time depends on the machine's load); the time bar only catches a runaway.
  const gm = require('../lib/git');
  const real = gm.run;
  let calls = 0;
  gm.run = (...a) => { calls++; return real(...a); };
  const t0 = Date.now();
  try { assert.deepEqual(anchors.stale(dir), []); } finally { gm.run = real; }
  assert.ok(calls <= 2, `${calls} git calls for 200 lines`);
  assert.ok(Date.now() - t0 < 3000, `${Date.now() - t0} ms`);
});

test('the replacement uses the package manager package.json declares', () => {
  const dir = project();
  put(dir, 'package.json', JSON.stringify({ name: 'x', packageManager: 'pnpm@9.12.0', scripts: { test: 'node --test' } }, null, 2) + '\n');
  git(dir, 'commit', '-qam', 'Rename the test:unit script to test');
  const s = anchors.stale(dir);
  assert.equal(s[0].fix.to, 'pnpm run test');
  assert.match(s[0].fix.why, /renamed to test[\s\S]*package manager is pnpm/);
});
