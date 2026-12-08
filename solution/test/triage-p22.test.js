// Session 22, triage of the last holdout3 and strict runs on cc1bbb9 (no regression found; three older gaps):
// - strict Sonnet J1b #2/#3: "What output format should the euro formatter produce…?" followed by a note was not seen
//   as a question to the person, so the answer was never asked to be kept;
// - holdout3 Haiku H3-06 #3: a migrations-only rule in French ("Tout index de migration Flyway…") or in the English
//   subject form ("Migrations that create an index…") was kept project-wide, not in the migration folder;
// - holdout3 Haiku H3-03 #1: the end example steered to file_contains with the NEXT value (">=3.10"), which a jump to
//   ">=3.11" never meets; for "while X says V", the end that always comes is file_lacks with the value now.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { askedQuestion } = require('../lib/capture');
const scope = require('../lib/scope');
const T = require('../lib/text');

test('a "what … should …?" question to the person, followed by a note, is a question', () => {
  assert.equal(askedQuestion('What output format should the euro formatter produce for an amount of 1250 (i.e. €12.50)?\n\n- **A)** `€12.50`: symbol first, dot decimal.\n- **B)** `12,50 €`: comma decimal, symbol after.\n- **C)** Locale-aware, with `Intl.NumberFormat`.\n\nI\'ll wait for your answer before writing anything.\n\nI also noticed that CLAUDE.md line 3 looks stale. The `test:unit` script was renamed to `test`. Once you\'ve answered, I\'ll fix that line too.'), true);
  assert.equal(askedQuestion('How would you like negative amounts shown?\n\n(I also noticed the lockfile is stale.)'), true);
});

test('a question Claude answers itself is still not one', () => {
  const done = '\n\nI changed `src/lib/money.ts`.\nI added a test.\nI ran the suite.\nAll tests pass now.';
  assert.equal(askedQuestion('What did the logs show?\nThe lockfile was stale, so I regenerated it.' + done), false);
  assert.equal(askedQuestion('What should happen on an empty cart was already covered by the spec; I followed it.' + done), false);
});

test('migration-only rules in French and in the English subject form find the migration folder', () => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-tr22-')));
  fs.mkdirSync(path.join(dir, 'src/main/resources/db/migration'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'src/main/resources/db/migration/V1__init.sql'), 'create table t (id int);\n');
  for (const r of ['Tout index de migration Flyway créé CONCURRENTLY doit avoir son fichier .sql.conf avec executeInTransaction=false',
    'Migrations that create an index CONCURRENTLY need their own .sql.conf with executeInTransaction=false']) {
    assert.match(String(scope.topicScope(dir, r)), /src\/main\/resources\/db\/migration/, r);
  }
  assert.equal(scope.topicScope(dir, 'Use Zod to validate API input'), null);
  assert.equal(scope.topicScope(dir, 'The migration to Valibot is done; use Valibot for new code'), null);
  assert.equal(scope.topicScope(dir, 'La stratégie de migration vers Valibot est validée : utilise Valibot pour le nouveau code'), null);
});

test('the end example for "while a file says V" is file_lacks with the value now', () => {
  assert.match(T.ENDS_HOW, /file_lacks=<path>:<the value now>[^`]*`?[^)]*while pyproject\.toml says >=3\.9/);
});
