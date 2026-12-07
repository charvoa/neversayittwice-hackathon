// Session 22, holdout3 Haiku H3-09-3: "we moved from black + flake8 to ruff" (and the French "on est passés de … à …")
// was not read as a decision, so nothing was kept and Stop never asked. Migration wording now counts.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isDecision } = require('../lib/capture');

test('migration wording is a decision, in English and French', () => {
  for (const p of ['FYI we moved from webpack to vite last month, the build lead wanted faster builds. Can you fix the config?',
    "We've migrated from Jest to Vitest because Jest kept timing out.", 'We switched over from yarn to pnpm.',
    'On est passés de Jest à Vitest le mois dernier. Tu peux corriger le test ?', 'On a migré vers pnpm, npm ne lit pas le lockfile.',
    'Moment a été remplacé par date-fns dans tout le projet.', 'On est passé à pnpm.']) {
    assert.equal(isDecision(p), true, p);
  }
});

test('moving files or offices, or a question about migrating, is not a decision', () => {
  for (const p of ['We moved to the new office last week, so the VPN changed. Can you check the build?', 'I moved the file to src/lib, can you update the import?',
    'Should we migrate from Jest to Vitest?', 'Can you move the helpers from utils.ts to lib/?']) {
    assert.equal(isDecision(p), false, p);
  }
});
