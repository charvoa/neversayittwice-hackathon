// Session 21 (holdout3 H3-09 on Haiku): `nsit similar "ruff does both linting and formatting in this repo; no black, no
// flake8"` found no similar line although CLAUDE.md said "Format with `black .` and lint with `flake8 src tests`", so a
// second ruff line was added. ruff replaces a formatter (black) and a linter (flake8): a tool may be in several
// families, and two tools clash only when they share one (black and flake8 do not).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const S = require('../lib/similarity');

const OLD = '- Format with `black .` and lint with `flake8 src tests` before every commit.';
test('a ruff rule is seen against the black + flake8 line', () => {
  for (const n of ['ruff does both linting and formatting in this repo; no black, no flake8',
    'Format and lint with ruff (`ruff format`, `ruff check`)',
    'Use ruff for formatting and linting']) {
    const r = S.compare(n, OLD);
    assert.ok(r && (r.kind === 'contradiction' || r.kind === 'duplicate'), n + ' -> ' + JSON.stringify(r));
  }
});
test('a formatter line and a linter line do not clash with each other', () => {
  assert.equal(S.compare('- Format with `black .` before committing.', '- Lint with `flake8 src` before committing.'), null);
  assert.equal(S.compare('- Sort imports with isort.', '- Lint with pylint.'), null);
  assert.equal(S.conflicts([{ file: 'CLAUDE.md', line: 3, text: '- Format with `black .`.' }, { file: 'CLAUDE.md', line: 4, text: '- Lint with `flake8 src`.' }]).length, 0);
});
test('black vs autopep8 and flake8 vs pylint still clash (same job)', () => {
  assert.equal((S.compare('Format with autopep8', 'Format with black') || {}).kind, 'contradiction');
  assert.equal((S.compare('Lint with pylint', 'Lint with flake8') || {}).kind, 'contradiction');
});
