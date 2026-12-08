// Session 22 Haiku re-run, 27x3 Py #3 (eval/results/20261208T062326-haiku): `cd stock && python3 -m unittest discover
// -s tests` failed (ImportError); then `cd stock && PYTHONPATH=src python3 -m unittest …` failed only because the shell
// was already in stock/ (`cd: no such file or directory: stock`); then the PYTHONPATH form passed. The ask named the
// failure "command not found", Claude saw that was wrong and declined the lesson. A failed `cd` means the command never
// ran: it is not a failure of that command.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-cd22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-cd22-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# shop\n');
  return dir;
}
function ev(dir, name, extra) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(name, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: name, ...extra })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const ctx = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';
const IMPORT = 'Exit code 1\nE\n======================================================================\nERROR: test_stock (unittest.loader._FailedTest)\nImportError: Failed to import test module: test_stock\nModuleNotFoundError: No module named \'stock\'\n';

for (const cdErr of ['Exit code 1\n(eval):cd:1: no such file or directory: stock', 'Exit code 1\n/bin/bash: line 1: cd: stock: No such file or directory']) {
  test(`a failed cd is not a failure of the command after it (${cdErr.split('\n')[1].slice(0, 20)}…)`, () => {
    const dir = project();
    ev(dir, 'PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: 'cd stock && python3 -m unittest discover -s tests' }, error: IMPORT });
    ev(dir, 'PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: 'cd stock && PYTHONPATH=src python3 -m unittest discover -s tests' }, error: cdErr });
    const c = ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'PYTHONPATH=src python3 -m unittest discover -s tests -v' }, tool_response: { stdout: '', stderr: 'Ran 2 tests in 0.000s\n\nOK\n' } }));
    assert.match(c, /PYTHONPATH=src/);
    assert.doesNotMatch(c, /command not found/);
  });
}
