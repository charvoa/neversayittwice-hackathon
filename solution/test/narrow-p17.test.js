// Fresh-eyes F2: a ban on renaming functions (or changing a shape) in a folder is not a ban on editing its files.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const G = require('../lib/guard');

const noPath = [
  'Until we ship 1.3.0, do not rename any exported function in src/api, because the mobile app still calls them by name.',
  'Never rename exported functions in src/api, because the mobile app calls them by name.',
  'Do not change the response shape in src/api/products.ts, because the partner feed reads it.',
  'Never remove a column from db/schema.sql, because old app versions still read it.',
  "Don't change the signature of `formatPrice` in src/lib/money.ts, because the invoices call it.",
];
const withPath = [
  'Never edit generated/ by hand, because pnpm gen overwrites it.',
  'Leave src/ui/checkout alone until the redesign is merged, because it is being rewritten.',
  'Never edit `package-lock.json` by hand, because npm owns it.',
  'Do not change files in vendor/, because they are copied from upstream.',
  'Never rename files in migrations/, because the migration table stores their names.',
];
for (const r of noPath) {
  test(`no path ban: ${r.slice(0, 70)}`, () => {
    for (const own of [false, true]) assert.deepEqual(G.derive(r, '/nonexistent', { own }).paths, [], `own=${own}`);
  });
}
for (const r of withPath) {
  test(`path ban kept: ${r.slice(0, 70)}`, () => {
    assert.ok(G.derive(r, '/nonexistent', { own: false }).paths.length >= 1);
  });
}

// Fresh-eyes F8: words that are not packages or commands give no import / command matcher.
const junk = [
  ['Until we ship 1.3.0, do not rename any exported function in src/api, because the mobile app still calls them by name.', 'rename'],
  ['Never use prod for tests, because it is shared.', 'prod'],
  ['Never prod, because it is shared.', 'prod'],
  ['Never use `float` for money, because of rounding.', 'float'],
  ['Never deploy on Fridays, because nobody is around to fix it.', 'deploy'],
];
for (const [r, w] of junk) {
  test(`no matcher from "${w}": ${r.slice(0, 50)}`, () => {
    for (const own of [false, true]) {
      const d = G.deriveContent(r, '/nonexistent', { own });
      assert.ok(!d.imports.includes(w), `import ${w} (own=${own})`);
      assert.ok(!G.derive(r, '/nonexistent', { own }).bash.some((b) => b.includes(w)), `bash ${w} (own=${own})`);
    }
  });
}
test('real package bans still give their matchers', () => {
  assert.ok(G.deriveContent('Never import moment, because date-fns is smaller.', '/x', { own: false }).imports.includes('moment'));
  assert.ok(G.deriveContent('Use date-fns, never moment, because it is smaller.', '/x', { own: false }).imports.includes('moment'));
  assert.ok(G.derive('Never run `prisma migrate reset`, because it wipes the shared database.', '/x', { own: false }).bash.length);
});
