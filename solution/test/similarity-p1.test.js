// P1 (review of 4 Dec): negation is a feature (opposite rules are not duplicates); a contradiction needs the same
// scope (folder, package file, file type) and the same object (`prisma migrate deploy` is not `prisma migrate reset`).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { compare, conflicts, rank } = require('../lib/similarity');

test('opposite wording is a contradiction, not a duplicate', () => {
  const r = compare('Never commit the generated lockfile', 'Always commit the generated lockfile');
  assert.equal(r && r.kind, 'contradiction');
  assert.equal(compare('Squash commits before merging', 'Do not squash commits before merging').kind, 'contradiction');
  assert.equal(compare('Validate API input with Zod', 'Use Zod to validate the API input').kind, 'duplicate', 'same polarity stays a duplicate');
});

test('a ban on one subcommand does not contradict another subcommand of the same tool', () => {
  const r = compare('Never run `prisma migrate reset`, because it wipes the shared database', 'Apply migrations with `prisma migrate deploy` in CI');
  assert.ok(!r || r.kind !== 'contradiction', JSON.stringify(r));
});

test('different folders or file types are not contradictions', () => {
  for (const [a, b] of [
    ['In packages/legacy, tests use jest', 'Write tests with vitest'],
    ['Indent Go files with tabs', 'Indent YAML files with spaces'],
    ['Use tabs in the Makefile', 'Use spaces for indentation in `*.ts` files'],
  ]) {
    const r = compare(a, b);
    assert.ok(!r || r.kind !== 'contradiction', `${a} / ${b}: ${JSON.stringify(r)}`);
  }
});

test('lines in two packages\' own CLAUDE.md files do not conflict', () => {
  const entries = [
    { file: 'packages/web/CLAUDE.md', line: 3, text: '- Run tests with vitest.' },
    { file: 'packages/legacy/CLAUDE.md', line: 3, text: '- Run tests with jest.' },
    { file: '.claude/rules/memory/a.md', line: 6, text: '- Use yarn here.', paths: ['apps/a/**'] },
    { file: '.claude/rules/memory/b.md', line: 6, text: '- Use npm here.', paths: ['apps/b/**'] },
  ];
  assert.deepEqual(conflicts(entries), []);
});

test('a nested CLAUDE.md overrides the root one for its folder: no conflict; two root-level files still conflict', () => {
  assert.deepEqual(conflicts([
    { file: 'CLAUDE.md', line: 3, text: '- Write tests with vitest.' },
    { file: 'packages/legacy/CLAUDE.md', line: 3, text: '- Write tests with jest.' },
  ]), []);
  assert.equal(conflicts([
    { file: 'CLAUDE.md', line: 3, text: '- Use pnpm, not npm.' },
    { file: 'CLAUDE.local.md', line: 3, text: '- Install with `npm install`.' },
  ]).length, 1);
});

test('Valibot replacing Zod is a contradiction with the Zod line', () => {
  const r = rank('Use Valibot for validation, because it is smaller', [{ file: 'CLAUDE.md', line: 3, text: '- Use Zod to validate API input.' }]);
  assert.equal(r[0].kind, 'contradiction');
});
