// Audit D-1: prose that negates a duty ("do not forget to run X", "you don't have to run X", "it is not necessary to
// edit p/") is not a ban. It must yield no matcher, so the command or path is never reminded about or refused.
// A real ban next to such prose still yields its matcher.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const G = require('../lib/guard');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-notban-'));
fs.mkdirSync(path.join(dir, 'config'));
const empty = (d) => !d.bash.length && !d.paths.length && !d.imports.length && !d.code.length;

const NOT_BANS = [
  'Do not forget to run `pnpm build`.',
  "Don't forget to run `pnpm build`.",
  'Never forget to run `pnpm lint`.',
  "Don't fail to run `pnpm test`.",
  "Don't hesitate to run `pnpm test`.",
  "You don't have to run `pnpm build`; CI does it.",
  'You do not have to run `make setup` again.',
  "You don't need to run `pnpm install`.",
  'It does not need to run `pnpm codegen`.',
  'It is not necessary to edit `config/` by hand.',
  'It is not necessary to edit config/ by hand.',
  "It's not required to run `pnpm codegen`.",
  'Not needed: running `pnpm codegen` locally.',
  "Don't forget to npm install.",
  'No need to edit `config/app.ts` yourself.',
];
for (const text of NOT_BANS) {
  for (const own of [true, false]) {
    test(`no matcher (${own ? 'own' : 'kept'}): ${text}`, () => {
      const d = G.deriveAll(text, dir, { own });
      assert.ok(empty(d), JSON.stringify(d));
    });
  }
}

test('real bans still yield their matcher', () => {
  assert.deepEqual(G.deriveAll('Do not run `pnpm build`.', dir, { own: true }).bash, [['pnpm', 'build']]);
  assert.deepEqual(G.deriveAll('Never edit `config/`.', dir, { own: true }).paths, ['config/**']);
  assert.deepEqual(G.deriveAll("Don't forget to never run `prisma migrate reset`.", dir).bash, [['prisma', 'migrate', 'reset']]);
  assert.deepEqual(G.deriveAll("Don't forget: never run `prisma migrate reset`.", dir).bash, [['prisma', 'migrate', 'reset']]);
  assert.deepEqual(G.deriveAll('You do not have to run `pnpm build`; never run `npm publish`.', dir).bash, [['npm', 'publish']]);
  assert.deepEqual(G.deriveAll('Never use npm.', dir).bash, [['npm']]);
});

test('end to end: a "do not forget" line never refuses its command', () => {
  const p = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-notban-e2e-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(p, 'CLAUDE.md'), '# app\n\n- Do not forget to run `pnpm build`.\n');
  assert.equal(G.all(p).length, 0);
});
