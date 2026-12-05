// Session 11: "no rush…" and "Actually, can you also…" are not corrections.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isCorrection } = require('../lib/guard');

test('polite openers and follow-up requests are not corrections', () => {
  for (const p of ['no rush, finish the refactor first', 'No worries, take your time.', 'No problem. Now add the tests.',
    'no need to run the full suite, just the api tests', 'Actually, can you also add a README?', 'Actually could you rename it to cart.ts',
    "Actually, let's also cover the empty cart", 'actually please add a changelog entry too', 'Actually, one more thing: add a test.',
    'No thanks, that is all for today.', 'No hurry. Then commit it.']) {
    assert.equal(isCorrection(p), false, p);
  }
});

test('real corrections still are', () => {
  for (const p of ['No, we use pnpm test here, not npm test.', 'No we use pnpm here', 'Nope, wrong command.', 'no. use vitest',
    'Actually, we use pnpm here, not npm.', 'Actually no, use vitest.', "actually that's not how we do it", 'Actually, it should be in src/api, not src/lib.',
    "That's wrong: dates go through date-fns.", 'I told you to use pnpm.', 'No, that is wrong: we use date-fns for dates, not moment.']) {
    assert.equal(isCorrection(p), true, p);
  }
});
