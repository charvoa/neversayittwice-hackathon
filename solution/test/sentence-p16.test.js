// Session 16: a qualifier in a later sentence does not switch off the ban in the first one.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const g = require('../lib/guard');

const d = (line, own) => g.derive(line, '/nonexistent', { own });
for (const own of [false]) {
  test(`later sentence "in CI" / "before" keeps the first sentence's ban (${own ? 'own' : 'kept'})`, () => {
    assert.deepEqual(d('Never edit files in generated/ by hand. The generator runs in CI and overwrites them.', own).paths, ['generated/**']);
    assert.deepEqual(d('Never run `prisma migrate reset`. Ask the tech lead before touching the schema.', own).bash, [['prisma', 'migrate', 'reset']]);
  });
  test(`a qualifier in the ban's own sentence still switches it off (${own ? 'own' : 'kept'})`, () => {
    assert.deepEqual(d("Don't edit src/api without a review. It is shared.", own).paths, []);
  });
}
test('own line: a qualifier anywhere still switches the whole paragraph off (prose is read as a whole)', () => {
  assert.deepEqual(d('Never edit files in generated/ by hand. The generator runs in CI and overwrites them.', true).paths, []);
});
test('own line: "never run `x` in CI" still gets no matcher', () => {
  assert.deepEqual(d('Never run `pnpm e2e` in CI. It is slow.', true).bash, []);
});
