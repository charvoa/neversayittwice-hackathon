// Session 11: instruction files often use semantic line breaks; a bullet wrapped over two rows is one rule.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const store = require('../lib/store');
const guard = require('../lib/guard');

function project(md) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-wrap-')));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  fs.mkdirSync(path.join(dir, 'src/generated'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'src/generated/client.ts'), 'x\n');
  return dir;
}
const MD = '# app\n\n- Do not edit files under\n  `src/generated/`: they come from `pnpm gen`.\n- Use pnpm, not npm.\n' +
  '- Keep commits small\nand focused on one change.\n\nRun the tests before pushing,\nbecause CI is slow.\nUse Node 20.\n\n' +
  '- Lists:\n  - nested item stays its own line.\n';

test('a wrapped bullet and a wrapped prose sentence are one entry each, with their first and last line', () => {
  const e = store.entries(project(MD));
  const t = e.map((x) => [x.line, x.end, x.text.trim()]);
  assert.deepEqual(t, [
    [3, 4, '- Do not edit files under `src/generated/`: they come from `pnpm gen`.'],
    [5, 5, '- Use pnpm, not npm.'],
    [6, 7, '- Keep commits small and focused on one change.'],
    [9, 10, 'Run the tests before pushing, because CI is slow.'],
    [11, 11, 'Use Node 20.'],
    [13, 13, '- Lists:'],
    [14, 14, '- nested item stays its own line.'],
  ]);
});

test('the guard reads the whole wrapped rule: negation on one row, path on the next', () => {
  const m = guard.all(project(MD)).find((x) => x.paths.length);
  assert.ok(m, 'a path matcher from the wrapped bullet');
  assert.ok(m.paths.some((g) => g.startsWith('src/generated')), JSON.stringify(m.paths));
});

test('editing or removing a wrapped line replaces every row of it', () => {
  const dir = project(MD);
  store.replace(dir, 'CLAUDE.md:3', '- Never edit `src/generated/`, because `pnpm gen` overwrites it. <!-- m:abc123 -->', { why: 'test', date: '2026-12-05' });
  let text = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
  assert.doesNotMatch(text, /Do not edit files under|they come from/);
  assert.match(text, /\n- Never edit `src\/generated\/`, because[^\n]*\n- Use pnpm, not npm\.\n/);
  store.forget(dir, 'CLAUDE.md:5', { why: 'test', date: '2026-12-05' }); // "Keep commits small" is now on line 5
  text = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
  assert.doesNotMatch(text, /Keep commits small|focused on one change/);
  assert.match(fs.readFileSync(path.join(dir, '.claude/memory/HISTORY.md'), 'utf8'), /Keep commits small and focused on one change/);
});

test('a kept line (with its m: id) is never joined with the next row', () => {
  const dir = project('# app\n\n## Project memory\n\n- Use pnpm, because the lockfile is pnpm. (user, 2026-12-01, setup; applies to the whole project) <!-- m:aa11bb -->\nstray prose row\n');
  const e = store.entries(dir);
  assert.equal(e[0].end, e[0].line);
  assert.equal(e[0].id, 'aa11bb');
});
