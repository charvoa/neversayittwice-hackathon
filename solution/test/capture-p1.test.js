// P1 (review of 4 Dec): "always" / "never" / "rather than" in a bug report or a task are not a decision to keep.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isDecision } = require('../lib/capture');

test('bug reports and task wording are not decisions', () => {
  for (const p of [
    'The build never shows up in the logs, can you check why?',
    'It always crashes on startup when I open the cart.',
    'Never mind, let us look at the footer instead.',
    'Fix the login rather than guessing at the cause.',
    'Why does the checkout test always fail on CI?',
    'The modal never closes on Safari.',
    'Look at the logs instead of guessing.',
  ]) assert.equal(isDecision(p), false, p);
});

test('decisions and conventions still count, including every scenario phrasing', () => {
  for (const p of [
    'We always use tabs for indentation in this project, because the shared editor config expects them. Nothing else to do.',
    'Important: never run `prisma migrate reset` in this project, because it wipes the shared dev database. Nothing to do now.',
    'Never edit anything in generated/ by hand: it is overwritten by `pnpm gen`. Nothing to do now.',
    "Two things to know, nothing to code: we use pnpm, never npm (the lockfile is pnpm's).",
    'From now on we use pnpm for everything in this project, not npm.',
    'Always run the tests before committing.',
    'Use date-fns rather than moment, because of bundle size.',
    'Please leave src/ui/checkout alone until the redesign branch is merged.',
    'Use date-fns instead of using moment.',
    'No, that is wrong for this project: we use date-fns for dates, not moment.',
    'Please never push straight to main.',
  ]) assert.equal(isDecision(p), true, p);
});
