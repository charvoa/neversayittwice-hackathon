// Session 16, audit B-8: a "?" inside code or a URL is not a question to the user.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { askedQuestion } = require('../lib/capture');

const NOT = [
  'Done. I changed `user?.name` so a missing user no longer throws.',
  'Updated the handler:\n\n```ts\nconst n = user?.name ?? "anon";\nreturn ok ? n : null;\n```',
  'Done: `const x = a ?? b` now has a default.',
  'The docs are at https://example.dev/search?q=retry&page=2 and the fix is in.',
  'Regex fixed: `/^v?\\d+$/` now accepts both forms.',
];
const YES = [
  'Which one should I use, Zod or Valibot?',
  'Should I go with `pnpm`?',
  'I used `x ?? y` for the default.\n\nWant me to update the tests too?',
  'Two options:\n1. keep it\n2. drop it\n\nWhich do you prefer?\n',
  '**Should I also migrate the old rows?**',
];
for (const m of NOT) test(`B-8: not a question: ${JSON.stringify(m.slice(0, 50))}`, () => assert.equal(askedQuestion(m), false));
for (const m of YES) test(`B-8: a question: ${JSON.stringify(m.slice(0, 50))}`, () => assert.equal(askedQuestion(m), true));
