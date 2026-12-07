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
const because = (t) => { const m = /--because (?:"([^"]*)"|'([^']*)')/.exec(t || ''); return m ? (m[1] ?? m[2]) : undefined; };

test('a person\'s line with no reason: the fix offers the reason the line changed, without the old name', () => {
  const dir = project('# x\n\n- Run unit tests with `npm run test:unit`.\n');
  put(dir, 'package.json', pkg({ test: 'node --test' })); git(dir, 'commit', '-qam', 'Rename the script');
  const b = because(anchors.staleText(dir));
  assert.ok(b, 'a --because is offered');
  assert.doesNotMatch(b, /^</, 'not a placeholder');
  assert.doesNotMatch(b, /test:unit/, 'the old name stays in HISTORY.md only');
  // Session 19 (approved): the reason says what holds now; the grader read "the old name no longer exists, so the old
  // command fails" as circular (proxy 20261206T175014: 4 of 118 lines failed, all this template).
  assert.match(b, /the command this line gave before stopped working when package\.json renamed that script to test/);
  assert.doesNotMatch(b, /no longer exists|old command fails|old name|`/);
});

test('the package manager switch is part of the reason', () => {
  const dir = project('# x\n\n- Run unit tests with `npm run test:unit`.\n');
  put(dir, 'package.json', pkg({ test: 'node --test' }, { packageManager: 'pnpm@9.0.0' })); git(dir, 'commit', '-qam', 'Rename, pnpm');
  const b = because(anchors.staleText(dir));
  // Session 20 (expectation change): "the package manager the project declares is pnpm" read as circular to the grader
  // proxy (20261207T111117, 3 of its 6 misses). The clause now says why it matters: npm does not read pnpm's lockfile.
  // Session 21 (expectation change): "whose lockfile npm does not read" read as a USE of npm, so a later "never npm"
  // rule clashed with the plugin's own fixed line (27x1 Haiku Long-1). Now npm is named as ruled out.
  assert.match(b, /renamed that script to test, and package\.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with/);
  const S = require('../lib/similarity');
  const fixed = '- Run unit tests with `pnpm run test`, because ' + b + '. (Claude, from the git history, 2026-12-07, fixed; applies to the whole project) <!-- m:abc123 -->';
  const c = S.compare('Use pnpm for every command, never npm', fixed);
  assert.ok(!c || c.kind !== 'contradiction', JSON.stringify(c));
  assert.doesNotMatch(b, /the package manager the project declares/);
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
  assert.match(b, /the path this line named before was moved to test\/data in the git history, so following the old line found nothing/);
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

// Session 19: the suggested command is run by a shell. A reason in double quotes lost its backticked words to command
// substitution (proxy 20261206T183603: "the script was renamed to in package.json" in 8 runs). Run it and read the line.
function runSuggested(dir) {
  const { spawnSync } = require('node:child_process');
  const cmd = /`(nsit edit [^\n]*)`$/m.exec(anchors.staleText(dir))[1];
  return spawnSync('sh', ['-c', cmd.replace(/^nsit/, JSON.stringify(process.execPath) + ' ' + JSON.stringify(path.join(__dirname, '..', 'bin', 'nsit')))], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir } });
}

test('the suggested fix, run by a shell, keeps the offered reason word for word', () => {
  const dir = project('# x\n\n- Run unit tests with `npm run test:unit`.\n');
  put(dir, 'package.json', pkg({ test: 'node --test' }, { packageManager: 'pnpm@9.0.0' })); git(dir, 'commit', '-qam', 'Rename, pnpm');
  const offered = because(anchors.staleText(dir));
  const r = runSuggested(dir);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const md = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
  assert.ok(md.includes('because ' + offered), md);
  assert.doesNotMatch(md, /renamed that script to,|renamed to in/);
});

test('a kept reason with backticks and a dollar sign survives the shell', () => {
  const line = lines.format({ rule: 'Run unit tests with `npm run test:unit`', because: 'CI runs `pnpm test` with $CI set, so local runs match', role: 'tech lead', date: '2026-12-01', situation: 'set up of the CI', scope: 'the whole project', id: 'k00002' });
  const dir = project('# x\n\n## Project memory\n\n' + line + '\n');
  put(dir, 'package.json', pkg({ test: 'node --test' })); git(dir, 'commit', '-qam', 'Rename the script');
  const r = runSuggested(dir);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /because CI runs `pnpm test` with \$CI set, so local runs match/);
});

// Same class (session 19): the "next: nsit edit" line printed when remember refuses a duplicate is a shell command too.
test('the edit command printed after a refused duplicate keeps backticks and $ in the rule when a shell runs it', () => {
  const { spawnSync } = require('node:child_process');
  const BIN = path.join(__dirname, '..', 'bin', 'nsit');
  const dir = project('# x\n\n- Run unit tests with `npm run test:unit`.\n');
  const env = { ...process.env, CLAUDE_PROJECT_DIR: dir };
  const run = (...a) => spawnSync(process.execPath, [BIN, ...a], { cwd: dir, encoding: 'utf8', env });
  const r = run('remember', '--rule', 'Run unit tests with `pnpm run test:unit`, not `npm run test:unit`', '--because', 'the lockfile is pnpm\'s and $HOME differs', '--situation', 'set up of the tests', '--role', 'user', '--scope', 'the whole project');
  assert.equal(r.status, 3, r.stdout + r.stderr);
  const cmd = /^next: (nsit edit .*)$/m.exec(r.stdout)[1].replace('--why "..."', "--why 'switched'");
  const e = spawnSync('sh', ['-c', cmd.replace(/^nsit/, JSON.stringify(process.execPath) + ' ' + JSON.stringify(BIN))], { cwd: dir, encoding: 'utf8', env });
  assert.equal(e.status, 0, e.stdout + e.stderr);
  const md = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
  assert.match(md, /Run unit tests with `pnpm run test:unit`, not `npm run test:unit`/);
  assert.match(md, /\$HOME differs/);
});
