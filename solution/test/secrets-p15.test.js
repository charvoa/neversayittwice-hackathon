// Session 15, audit C-5 and C-2. Synthetic values only.
//   C-5 cleaning up a leak the check missed must not copy it into HISTORY.md: `--withhold` on forget and edit.
//   C-2 keyword gaps: "password Xk9…" (no "is"), YAML `DB_PASS: …`, `pw: …`, French ("clé API : …", "jeton : …"),
//       and a .env value written URL-encoded or base64-encoded.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');
const { findSecrets } = require('../lib/secrets');
const BIN = path.join(__dirname, '..', 'bin', 'nsit');

const v = (...parts) => parts.join('');
const VAL = v('Xk9p', 'Lm2q', 'Wt7z');

function project(md) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-sec15-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}
function nsit(dir, ...args) {
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-06' } });
  return { code: r.status, out: r.stdout + r.stderr };
}

test('C-5: forget --withhold keeps the old wording out of HISTORY.md', () => {
  // a leak the check does not see: a plain word as a value
  const leak = '- Staging login uses the word bluefalcon, because QA shares it. (QA lead, 2026-12-01, while testing; applies to the whole project) <!-- m:abc123 -->';
  const dir = project(`# app\n\n## Project memory\n\n${leak}\n`);
  const r = nsit(dir, 'forget', 'm:abc123', '--why', 'it named a login value', '--withhold');
  assert.equal(r.code, 0, r.out);
  const hist = fs.readdirSync(dir, { recursive: true }).filter((f) => /HISTORY\.md$/.test(f)).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  assert.ok(hist.length, 'HISTORY.md was written');
  assert.ok(!hist.includes('bluefalcon'), 'the wording is withheld');
  assert.match(hist, /withheld/);
  assert.ok(!fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8').includes('bluefalcon'));
});

test('C-5: edit --withhold too', () => {
  const leak = '- Staging login uses the word bluefalcon, because QA shares it. (QA lead, 2026-12-01, while testing; applies to the whole project) <!-- m:abc124 -->';
  const dir = project(`# app\n\n## Project memory\n\n${leak}\n`);
  const r = nsit(dir, 'edit', 'm:abc124', '--rule', 'Get the staging login from the QA vault', '--because', 'it rotates', '--situation', 'while testing', '--role', 'QA lead', '--why', 'removed a value', '--withhold');
  assert.equal(r.code, 0, r.out);
  const hist = fs.readdirSync(dir, { recursive: true }).filter((f) => /HISTORY\.md$/.test(f)).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  assert.ok(!hist.includes('bluefalcon'));
});

test('C-2: phrasings that hold a value are caught', () => {
  for (const s of [
    `the staging password ${VAL} works`,
    `DB_PASS: ${VAL}`,
    `pw: ${VAL}`,
    `pw=${VAL}`,
    `la clé API : ${VAL}`,
    `le jeton : ${VAL}`,
    `mot de passe ${VAL}`,
  ]) assert.ok(findSecrets(s).length, s);
});

test('C-2: ordinary prose with the same words is not', () => {
  for (const s of [
    'the password reset flow sends an email',
    'use a token bucket for rate limits',
    'DB_PASS: set in the vault',
    'the api key rotation runs weekly',
    'pw: see the team vault',
    'run the password tests before merging',
  ]) assert.deepEqual(findSecrets(s), [], s);
});

test('C-2: a .env value written URL-encoded or base64-encoded is caught', () => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-sec15e-')));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  const raw = v('p@ss', '/w0rd', '+Q9z');
  fs.writeFileSync(path.join(dir, '.env'), `DB_PASSWORD=${raw}\n`);
  assert.ok(findSecrets(`use ${encodeURIComponent(raw)} in the URL`, { projectDir: dir }).length, 'url-encoded');
  assert.ok(findSecrets(`header ${Buffer.from(raw).toString('base64')}`, { projectDir: dir }).length, 'base64');
});
