// Fresh-eyes F11: a kept line of the person's that went stale is fixed in place as theirs: the suggested nsit edit
// keeps their role, reason and situation, and only the out-of-date name changes (--why says it was stale).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const anchors = require('../lib/anchors');
const BIN = path.join(__dirname, '..', 'bin', 'nsit');

function put(dir, file, text) { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), text); }
function git(dir, ...args) { return execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
const pkg = (scripts) => JSON.stringify({ name: 'x', version: '1.0.0', scripts }, null, 2) + '\n';
const KEPT = '- Seed the database with `npm run seed` before the API tests, because the tests read the demo products. (user, 2026-12-01, while writing the API tests; applies to the whole project) <!-- m:abc123 -->';

function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-own-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  put(dir, 'CLAUDE.md', '# shop\n\n## Project memory\n\n' + KEPT + '\n');
  put(dir, 'package.json', pkg({ seed: 'node seed.js', test: 'node --test' }));
  git(dir, 'init', '-q', '-b', 'main'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'skeleton');
  put(dir, 'package.json', pkg({ 'db:seed': 'node seed.js', test: 'node --test' }));
  git(dir, 'commit', '-qam', 'Rename seed to db:seed');
  return dir;
}

test('the stale fix of a person\'s kept line keeps their role, reason and situation', () => {
  const dir = project();
  const c = anchors.staleText(dir);
  assert.ok(c, 'reported');
  const cmd = /`(nsit edit m:abc123 [^\n]*)`/.exec(c)[1];
  assert.doesNotMatch(cmd, /--role/, 'no --role: the edit keeps the person\'s');
  assert.match(cmd, /--because 'the tests read the demo products'/); // single quotes since session 19 (shell-safe)
  assert.match(cmd, /--situation 'while writing the API tests'/);
  assert.match(cmd, /--why 'stale: /);
  assert.doesNotMatch(c, /the user accepts these fixes/);
  // run it as Claude would: the line stays the person's, with its reason and situation
  const args = [];
  const re = /--(\w+) (?:'([^']*)'|"([^"]*)")/g;
  let m;
  while ((m = re.exec(cmd))) args.push('--' + m[1], m[2] != null ? m[2] : m[3]);
  const r = spawnSync(process.execPath, [BIN, 'edit', 'm:abc123', ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-06' } });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const md = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
  assert.match(md, /`npm run db:seed`/);
  assert.match(md, /because the tests read the demo products\. \(user, 2026-12-06, while writing the API tests,/);
});
