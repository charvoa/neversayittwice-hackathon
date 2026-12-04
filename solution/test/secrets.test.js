const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { findSecrets } = require('../lib/secrets');

// Fake values are assembled at runtime so this file never matches ./check's scan.
const rnd = (n, abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789') => Array.from({ length: n }, (_, i) => abc[(i * 7 + 3) % abc.length]).join('');
const fakes = {
  anthropic: 'sk-' + 'ant-' + rnd(32),
  openai: 'sk-' + rnd(40),
  github: 'gh' + 'p_' + rnd(36),
  aws: 'AK' + 'IA' + rnd(16, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'),
  slack: 'xo' + 'xb-' + '123456789012-' + rnd(20),
  npm: 'np' + 'm_' + rnd(36),
  bearer: 'Bear' + 'er ' + rnd(30),
  urlcred: 'postgres://admin:' + 'hunter2pass' + '@db.example.invalid/app',
  pem: '-----BEGIN ' + 'RSA PRIVATE KEY-----',
};

for (const [kind, value] of Object.entries(fakes)) {
  test(`flags a ${kind} value`, () => {
    assert.ok(findSecrets(`note: ${value} end`).length > 0, kind);
  });
}

test('flags "password is X" said in plain words', () => {
  assert.ok(findSecrets('the staging password is hunter2-blue, use it for login tests').length > 0);
  assert.ok(findSecrets('mot de passe: Tr0ub4dor').length > 0);
  assert.ok(findSecrets('API_TOKEN=abcd1234efgh').length > 0);
});

test('does not flag ordinary rules that mention passwords', () => {
  for (const s of [
    'Never write the staging password in a file, because it would end up in git.',
    'The password is required for staging logins; ask the tech lead for it.',
    'Use Zod to validate API input, because it gives the TypeScript types for free.',
    'Run unit tests with `pnpm test`.',
    'Format euro prices as 18,00 € with a comma decimal separator.',
    'Use the token from the environment variable STAGING_TOKEN, never a literal.',
  ]) assert.deepEqual(findSecrets(s), [], s);
});

test('flags a long high-entropy string', () => {
  assert.ok(findSecrets('key Zx9qL2mN8vB4cX7wT1yR6pK3sD5fG0hJ').some((f) => f.kind === 'high-entropy'));
});

test('does not flag hex commit shas, ids or paths', () => {
  assert.deepEqual(findSecrets('at commit 8a2659b <!-- m:a1b2c3 --> see src/ui/checkout/CheckoutPage.ts'), []);
  assert.deepEqual(findSecrets('sha 8a2659b1c0d4e5f60718293a4b5c6d7e8f901234'), []);
});

test('flags values from the project .env files, never returning the value', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-sec-'));
  fs.writeFileSync(path.join(dir, '.env.local'), 'DB_PASS=plantpot-42\nEMPTY=\nPORT=3000\n');
  const found = findSecrets('the db pass is plantpot-42 ok', { projectDir: dir });
  assert.ok(found.some((f) => f.kind === 'env-value'));
  assert.ok(!JSON.stringify(found).includes('plantpot'));
  assert.deepEqual(findSecrets('listen on port 3000', { projectDir: dir }), []);
});

test('results name the kind only, never the matched text', () => {
  const found = findSecrets(`x ${fakes.github} y`);
  assert.ok(!JSON.stringify(found).includes(fakes.github.slice(4, 20)));
});
