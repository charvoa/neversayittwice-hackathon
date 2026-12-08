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

// Session 22 final validation, strict Sonnet J1b #2 #3: the question came first, then a paragraph about a stale CLAUDE.md
// line, so only the end of the message was read and the answer was not taken as one.
const LATER = [
  "Which format should the euro formatter output for 123456 (€1,234.56 in cents)?\n\n- **A:** `€1,234.56` (symbol first)\n- **B:** `€ 1.234,56` (NL style)\n- **C:** `1.234,56 €` (DE style)\n\nI'll wait for your answer before writing anything.\n\nSeparately, CLAUDE.md line 3 looks stale. The `test:unit` script was renamed to `test` in commit 29ab7c5. I haven't touched it because you asked me not to write anything yet, but I can update it once you've answered.",
  "Which output format do you want for the euro formatter?\n\n1. `€1,234.56`: symbol first.\n2. `€ 1.234,56`: symbol first, with Dutch/German separators.\n3. `1.234,56 €`: symbol after the amount.\n\nI'm assuming the input is an integer number of cents, like `formatPrice` takes pence. I haven't written anything yet.\n\nOnce you've answered, I'll also fix a stale line in `CLAUDE.md`. It still says `npm run test:unit`, but that script was renamed to `test` and the project uses pnpm.",
];
for (const m of LATER) test(`a question to the person followed by other paragraphs: ${JSON.stringify(m.slice(0, 40))}`, () => assert.equal(askedQuestion(m), true));
const RHETORIC = [
  "Why did the build fail?\n\nThe lockfile was out of date, so pnpm refused to install. I regenerated it and the build passes now. Nothing else changed in the project, and the tests are green on this branch as well. The change is small and covered by the existing tests, which all pass on this branch; nothing else in the module moved, the public types are the same, and the release notes need no new entry for it. The change is small and covered by the existing tests, which all pass on this branch; nothing else in the module moved, the public types are the same, and the release notes need no new entry for it.",
  "What changed? The handler now returns early on an empty body, which removes the crash. I also added a test for it, and the suite passes. The rest of the module is untouched, and the types still check. The change is small and covered by the existing tests, which all pass on this branch; nothing else in the module moved, the public types are the same, and the release notes need no new entry for it. The change is small and covered by the existing tests, which all pass on this branch; nothing else in the module moved, the public types are the same, and the release notes need no new entry for it.",
];
for (const m of RHETORIC) test(`a question Claude answers itself, far from the end, is not a question: ${JSON.stringify(m.slice(0, 30))}`, () => assert.equal(askedQuestion(m), false));
