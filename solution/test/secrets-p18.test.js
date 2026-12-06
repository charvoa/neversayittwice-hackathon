// Fresh-eyes F5: a PIN, a door or alarm code, and a passphrase made of words are credentials. Synthetic values only.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { findSecrets } = require('../lib/secrets');
const BIN = path.join(__dirname, '..', 'bin', 'nsit');

const v = (...parts) => parts.join('');
const secret = [
  `The admin PIN is ${v('44', '17')}`,
  `the door code is ${v('77', '31')}#`,
  `Alarm code: ${v('9', '0', '2', '1')}`,
  `the safe code = *${v('55', '12')}`,
  `our passcode is ${v('20', '86', '11')}`,
  `the passphrase is ${v('cobalt ', 'walrus ', 'pickle ', 'lantern')}`,
  `passphrase: "${v('orbit ', 'velvet ', 'tundra')}"`,
  `le digicode est ${v('48', '20')}B`,
];
const fine = [
  'the PIN is required for refunds',
  'the PIN is 4 digits long',
  'the door code is kept by the office manager',
  'the HTTP status code is 404 when the order is missing',
  'the error code is 500',
  'pin react to 18.2.0 until the upgrade lands',
  'the passphrase is stored in the vault, never in the repo',
  'the passphrase is what unlocks the signing key',
  'the passphrase is rotated every quarter by the security team',
  'pin the node version to 20',
  'exit code is 1 when lint fails',
  'the passphrase is "example words here" in the docs',
];

for (const t of secret) test(`credential: ${t.replace(/\d/g, '#')}`, () => assert.ok(findSecrets(t).length, t));
for (const t of fine) test(`not a credential: ${t}`, () => assert.equal(findSecrets(t).length, 0, t));

test('remember refuses a PIN, and edit of a line holding a door code keeps it out of HISTORY.md', () => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-sec18-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  const code = v('77', '31');
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# app\n\n## Project memory\n\n' +
    `- Let couriers in through the side door, the door code is ${code}#, because the front desk closes at six. (user, 2026-12-01, while planning deliveries; applies to the whole project) <!-- m:abc123 -->\n`);
  const run = (...args) => spawnSync(process.execPath, [BIN, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-06' } });
  const r1 = run('remember', '--role', 'user', '--rule', `Use the admin PIN ${v('44', '17')} for refunds; the admin PIN is ${v('44', '17')}`, '--because', 'refunds need an admin', '--situation', 'while testing refunds');
  assert.equal(r1.status, 2, r1.stdout + r1.stderr);
  assert.match(r1.stdout + r1.stderr, /credential/);
  const r2 = run('edit', 'abc123', '--rule', 'Let couriers in through the side door, the code is kept by the front desk', '--because', 'the front desk closes at six', '--situation', 'while planning deliveries', '--why', 'the code must not be in the repo');
  assert.equal(r2.status, 0, r2.stdout + r2.stderr);
  const h = fs.readFileSync(path.join(dir, '.claude/memory/HISTORY.md'), 'utf8');
  assert.ok(!h.includes(code), h);
  assert.ok(!fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8').includes(code));
});

test('a placeholder passphrase is not read as a passphrase (the older keyword check may still flag it)', () => {
  assert.ok(!findSecrets("SNOWFLAKE_PRIVATE_KEY_PASSPHRASE='your-passphrase'").some((x) => x.kind === 'passphrase'));
});
