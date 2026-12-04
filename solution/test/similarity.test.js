const { test } = require('node:test');
const assert = require('node:assert/strict');
const { compare, rank, conflicts } = require('../lib/similarity');

test('"pnpm not npm" contradicts a line that runs npm', () => {
  const r = compare('Use pnpm for everything, not npm, because the lockfile is pnpm\'s', 'Run unit tests with `npm run test:unit`.');
  assert.equal(r.kind, 'contradiction');
  assert.match(r.why, /npm/);
});

test('a new tool from the same family contradicts the old one even without "not"', () => {
  assert.equal(compare('Use date-fns for dates', 'Format dates with moment').kind, 'contradiction');
  assert.equal(compare('We use vitest', 'Run the suite with jest').kind, 'contradiction');
});

test('a line that already forbids the old tool is not a contradiction', () => {
  assert.notEqual(compare('Use pnpm, not npm', 'Never use npm here, the lockfile is pnpm\'s').kind, 'contradiction');
});

test('near-identical wording is a duplicate', () => {
  assert.equal(compare('Validate API input with Zod', 'Use Zod to validate the API input').kind, 'duplicate');
});

test('unrelated lines are not similar', () => {
  assert.equal(compare('Use Zod to validate API input', 'Prices are integers in pence; format them with `formatPrice`.'), null);
});

test('rank orders contradictions first and drops unrelated lines', () => {
  const entries = [
    { file: 'CLAUDE.md', line: 3, text: '- Run unit tests with `npm run test:unit`.' },
    { file: 'CLAUDE.md', line: 4, text: '- Prices are integers in pence; format them with `formatPrice` from `src/lib/money.ts`.' },
  ];
  const r = rank('From now on use pnpm, not npm', entries);
  assert.equal(r.length, 1);
  assert.equal(r[0].line, 3);
  assert.equal(r[0].kind, 'contradiction');
});

test('conflicts finds pairs across files and ignores a line against itself', () => {
  const entries = [
    { file: 'CLAUDE.md', line: 3, text: '- Use pnpm, not npm.' },
    { file: '.claude/rules/memory/x.md', line: 5, text: '- Install packages with npm install.' },
    { file: 'CLAUDE.md', line: 4, text: '- Prices are in pence.' },
  ];
  const c = conflicts(entries);
  assert.equal(c.length, 1);
  assert.equal(c[0].kind, 'contradiction');
});

test('a new rule that settles a tool choice covers an existing line using that tool (similar/remember), but lint does not flag such pairs', () => {
  const { rank, conflicts } = require('../lib/similarity');
  const old = { file: 'CLAUDE.md', line: 3, text: '- Run unit tests with `pnpm run test`, because the script is test. (user, 2026-12-04, fixed after a rename; applies to the whole project) <!-- m:aaa111 -->' };
  const r = rank('Use pnpm for all package commands, never npm', [old]);
  assert.equal(r[0].kind, 'duplicate');
  assert.match(r[0].why, /pnpm/);
  const other = { file: 'CLAUDE.md', line: 4, text: '- Use pnpm, not npm, because the lockfile is pnpm. (user, 2026-12-04, agreed; applies to the whole project) <!-- m:bbb222 -->' };
  const build = { file: 'CLAUDE.md', line: 5, text: '- Build with `pnpm build` before a release.' };
  assert.deepEqual(conflicts([other, build]), []);
});

test('conflicts stops after its comparison budget', () => {
  const { conflicts } = require('../lib/similarity');
  const e = (i, text) => ({ file: 'CLAUDE.md', line: i, text });
  const list = [e(1, '- Use pnpm for every command.'), e(2, '- Use npm for every command.'), e(3, '- Use pnpm for every command.')];
  assert.ok(conflicts(list).length >= 1);
  assert.equal(conflicts(list, 0).length, 0);
});
