// Session 22, holdout3 Haiku H3-09: "Use ruff …; black and flake8 are no longer used" did not match the line "Format with
// `black .` and lint with `flake8 src tests`": negation was read only before a tool ("not black"), so black and flake8
// counted as used. Trailing negations ("X and Y are no longer used / removed / dropped / replaced") now rule them out.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { main } = require('../lib/cli');

const OLD = '- Format with `black .` and lint with `flake8 src tests` before every commit.';
function nsit(md, ...argv) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-tn-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-tn-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# py\n\n${md}\n`);
  const out = [];
  process.env.CLAUDE_PROJECT_DIR = dir;
  let code;
  try { code = main(argv, (s) => out.push(s)); } catch (e) { code = e.code || 1; out.push(String(e.message)); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
  return { code, out: out.join('\n'), md: fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8') };
}

test('similar finds the black/flake8 line for a ruff rule that says they are no longer used, removed or dropped', () => {
  for (const t of ['Use ruff for linting and formatting; black and flake8 are no longer used',
    'Lint and format with ruff, because black and flake8 were removed from the dev dependencies',
    'Use ruff for formatting and linting: black, flake8 dropped']) {
    const r = nsit(OLD, 'similar', t);
    assert.match(r.out, /CLAUDE\.md:3/, t + '\n' + r.out);
  }
});

test('remember refuses the ruff rule as contradicting the black/flake8 line, and keeps no guard on the word "used"', () => {
  const r = nsit(OLD, 'remember', '--rule', 'Use ruff for linting and formatting; black and flake8 are no longer used',
    '--because', 'the team moved to ruff, one fast tool for both', '--situation', 'switching linters', '--role', 'user', '--scope', 'the whole project');
  assert.equal(r.code, 3, r.out);
  assert.match(r.out, /contradicts|repeats/);
  assert.doesNotMatch(r.out, /imports? of used|guards imports of/);
});

test('a plain mention is not a negation: "keep black, it is used by the pre-commit hook" rules nothing out', () => {
  const r = nsit(OLD, 'similar', 'Run the pre-commit hook before pushing, it is used by CI');
  assert.doesNotMatch(r.out, /contradiction/);
});
