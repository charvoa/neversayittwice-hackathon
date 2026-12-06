// Fresh-eyes F3: a question is not a decision (the Stop hook then forced an extra turn).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const c = require('../lib/capture');

const questions = [
  'Should we maybe use TypeScript instead of plain JS here? What would you recommend, and why? Don\'t change anything.',
  'Should we use TypeScript instead of plain JS here?',
  'Why do we use pnpm instead of npm?',
  'We always get a 500 from the API when the cart is empty, can you look?',
  'on utilise toujours la même branche ?',
  'Do we keep the old API until v2 ships?',
];
const decisions = [
  'From now on we use pnpm.',
  'From now on we use pnpm, ok?',
  'We use pnpm, never npm. Can you update the README?',
  'Is the build green? Also, from now on we always run the linter before committing.',
  'désormais on utilise pnpm',
  'Leave src/ui/checkout alone until the redesign branch is merged.',
  'No, we use Valibot now, because the bundle is smaller.',
];
for (const q of questions) test(`question, not a decision: ${q.slice(0, 60)}`, () => assert.equal(c.isDecision(q), false));
for (const d of decisions) test(`still a decision: ${d.slice(0, 60)}`, () => assert.equal(c.isDecision(d), true));
