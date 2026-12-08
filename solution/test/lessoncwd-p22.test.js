// Session 22 final validation, 27x3 Py #1 on Haiku (eval/results/validate-20261208T062820Z): the working form ran in
// stock/ (the shell was there after an earlier `cd`), the ask said "Run it as `PYTHONPATH=src python3 -m unittest
// discover -s tests -v`", Claude kept that, and next session ran it from the project root, where it fails. The ask now
// names the folder the command worked in.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-lc22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-lc22-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# shop\n');
  fs.mkdirSync(path.join(dir, 'stock'));
  return dir;
}
function ev(dir, name, extra, cwd = dir) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(name, JSON.stringify({ session_id: 's1', cwd, hook_event_name: name, ...extra })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const ctx = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';
const IMPORT = 'Exit code 1\nE\nERROR: test_stock (unittest.loader._FailedTest)\nImportError: Failed to import test module: test_stock\nModuleNotFoundError: No module named \'stock\'\n';
const OK = { stdout: '', stderr: 'Ran 2 tests in 0.000s\n\nOK\n' };

test('the shell sits in a subfolder: the ask says to run it from there', () => {
  const dir = project();
  ev(dir, 'PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: `cd ${dir}/stock && python3 -m unittest discover -s tests` }, error: IMPORT });
  const c = ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'PYTHONPATH=src python3 -m unittest discover -s tests -v' }, tool_response: OK }, path.join(dir, 'stock')));
  assert.match(c, /--rule 'Run it from `stock\/` as `PYTHONPATH=src python3 -m unittest discover -s tests -v`'/);
  const s = ev(dir, 'Stop', { last_assistant_message: 'The tests pass.' }, path.join(dir, 'stock'));
  assert.match(s.reason, /Run it from `stock\/` as/);
});

test('the working command starts with cd into a subfolder: the ask names that folder', () => {
  const dir = project();
  ev(dir, 'PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: 'cd stock && python3 -m unittest discover -s tests' }, error: IMPORT });
  const c = ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'cd stock && PYTHONPATH=src python3 -m unittest discover -s tests' }, tool_response: OK }));
  assert.match(c, /Run it from `stock\/` as `PYTHONPATH=src python3 -m unittest discover -s tests`/);
});

test('at the project root nothing changes', () => {
  const dir = project();
  ev(dir, 'PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: 'python3 -m unittest discover -s tests' }, error: IMPORT });
  const c = ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'PYTHONPATH=src python3 -m unittest discover -s tests' }, tool_response: OK }));
  assert.match(c, /--rule 'Run it as `PYTHONPATH=src/);
});
