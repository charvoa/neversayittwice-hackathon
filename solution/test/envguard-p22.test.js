// Session 22, Py misses in the final validation (Sonnet Py #1, Haiku Py #2 #3): a lesson kept as
// "run it as `PYTHONPATH=src python3 -m unittest discover -s tests`" got no reminder and no refusal when the next session
// ran the bare form (chained after `cat … && ls tests &&`, with `-t .` added); afterwards the plugin asked for the lesson
// again. Now: the plugin's own proven lesson (role "Claude, after a failed command") refuses the same command family run
// without the variable, naming the form; anyone else's line reminds once; a lesson already kept is not asked for again.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');
const F = require('../lib/failures');

const PROVEN = '- Run the stock Python tests as `PYTHONPATH=src python3 -m unittest discover -s tests` from stock/, because the package uses a src/ layout and is not installed, so without src on the path the tests fail with ModuleNotFoundError. (Claude, after a failed command, 2026-12-07, running the stock tests; applies to the whole project) <!-- m:pyenv1 -->';
const PERSON = '- Run the stock Python tests as `PYTHONPATH=src python3 -m unittest discover -s tests`, because the package uses a src/ layout. (user, 2026-12-07, while setting up stock; applies to the whole project) <!-- m:pyenv2 -->';

function project(line) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-envg-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-envg-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# app\n\n## Project memory\n\n${line}\n`);
  return dir;
}
function bash(dir, command, session = 's2') {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    return run('PreToolUse', JSON.stringify({ session_id: session, hook_event_name: 'PreToolUse', cwd: dir, tool_name: 'Bash', tool_input: { command }, tool_use_id: 't' + Math.random() })) || {};
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const h = (o) => (o && o.hookSpecificOutput) || {};

test('a proven env lesson refuses the bare form, even chained and with more arguments, and names the form and the line', () => {
  const dir = project(PROVEN);
  for (const cmd of ['python3 -m unittest discover -s tests',
    'cat pyproject.toml && ls tests && python3 -m unittest discover -s tests -t . 2>&1 | tail -30',
    'cd stock && python3 -m unittest discover -s tests -v']) {
    const o = h(bash(dir, cmd));
    assert.equal(o.permissionDecision, 'deny', cmd);
    assert.match(o.permissionDecisionReason, /PYTHONPATH=src python3 -m unittest discover -s tests/, cmd);
    assert.match(o.permissionDecisionReason, /CLAUDE\.md:5/, cmd);
  }
});

test('the right form passes: prefix, export or env earlier in the chain; other commands pass', () => {
  const dir = project(PROVEN);
  for (const cmd of ['cd stock && PYTHONPATH=src python3 -m unittest discover -s tests',
    'export PYTHONPATH=src && python3 -m unittest discover -s tests -t .',
    'env PYTHONPATH=src python3 -m unittest discover -s tests',
    'PYTHONPATH=src:lib python3 -m unittest discover -s tests',
    'python3 -m pytest -q', 'python3 scripts/report.py', 'git status', 'ls tests']) {
    assert.notEqual(h(bash(dir, cmd)).permissionDecision, 'deny', cmd);
  }
});

test("a person's line with an env form reminds once and never refuses", () => {
  const dir = project(PERSON);
  const a = h(bash(dir, 'python3 -m unittest discover -s tests'));
  assert.notEqual(a.permissionDecision, 'deny');
  assert.match(a.additionalContext || '', /PYTHONPATH=src python3 -m unittest discover -s tests/);
  const b = h(bash(dir, 'python3 -m unittest discover -s tests'));
  assert.notEqual(b.permissionDecision, 'deny');
  assert.doesNotMatch(b.additionalContext || '', /PYTHONPATH=src/, 'once per session');
});

test('a failure then the env form: no lesson asked when a kept line already gives that form', () => {
  const dir = project(PROVEN);
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    const st = {};
    F.noteFailure(dir, st, { command: 'python3 -m unittest discover -s tests -t .', error: "ModuleNotFoundError: No module named 'stock'\nExit code 1", session: 's2' });
    assert.equal(F.noteSuccess(dir, st, { command: 'PYTHONPATH=src python3 -m unittest discover -s tests -t .' }), null);
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
});

test("a person's tip with an env form reminds only for that same command, not the whole family (pydantic-ai clone)", () => {
  const dir = project('- Hunt for new failures with `HISTORY_PROPERTY_EXAMPLES=1000 uv run pytest tests/test_history_properties.py`, which draws 1000 randomized examples per test.');
  assert.equal(h(bash(dir, 'uv run pytest tests/test_agent.py -x')).additionalContext, undefined, 'another test file: nothing');
  assert.match(h(bash(dir, 'uv run pytest tests/test_history_properties.py -q', 's3')).additionalContext || '', /HISTORY_PROPERTY_EXAMPLES=1000/);
});

test('store.readOnly: instruction files are read once inside it, fresh again outside it', () => {
  const store = require('../lib/store');
  const dir = project(PROVEN);
  const md = path.join(dir, 'CLAUDE.md');
  const seen = store.readOnly(() => {
    const a = store.entries(dir).length;
    fs.appendFileSync(md, '- Another line, because reasons. (user, 2026-12-07, testing; applies to the whole project)\n');
    return [a, store.entries(dir).length];
  });
  assert.deepEqual(seen, [1, 1], 'the second read inside is the first one');
  assert.equal(store.entries(dir).length, 2, 'outside, the file is read again');
});
