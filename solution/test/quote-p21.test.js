// Session 21 (strict run 20261207T110150, Backing and Content): Claude ran `nsit similar "Never import `moment`; …"`.
// Inside double quotes the shell runs `moment` as a command, so the word drops out of what nsit gets (any mode), and in
// the default mode the command is not pre-approved, so the person got a prompt for the plugin's own step. Now an nsit
// call with a backtick or $(…) outside single quotes is refused, in every mode, with the fix: single quotes.
// This REFUSES MORE (named). Nothing new is approved.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-q-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# shop\n');
  return dir;
}
function pre(dir, command, mode) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    const body = { session_id: 's1', cwd: dir, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command }, permission_mode: mode };
    return run('PreToolUse', JSON.stringify(body));
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision) || null;
const reason = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecisionReason) || '';

test('an nsit call with backticks or $(…) inside double quotes is refused in every mode, with the single-quote fix', () => {
  const dir = project();
  for (const mode of ['default', 'acceptEdits', 'bypassPermissions']) for (const cmd of [
    'nsit similar "Never import `moment`; use `date-fns` for dates"',
    'nsit remember --rule "Run `pnpm test`" --because "the lockfile is pnpm" --situation s --role user',
    'nsit similar "use $(cat x)"',
    'nsit similar `echo hi`',
  ]) {
    const r = pre(dir, cmd, mode);
    assert.equal(decision(r), 'deny', mode + ': ' + cmd);
    assert.match(reason(r), /single quotes/);
    assert.match(reason(r), /runs? as a command/);
  }
});

test('single-quoted backticks are fine and pre-approved; other commands with backticks are not this check\'s business', () => {
  const dir = project();
  assert.equal(decision(pre(dir, "nsit similar 'Never import `moment`; use `date-fns` for dates'", 'default')), 'allow');
  assert.equal(decision(pre(dir, 'nsit similar "use pnpm, never npm"', 'default')), 'allow');
  assert.equal(pre(dir, 'echo "`date`"', 'default'), null);
  assert.equal(pre(dir, 'git commit -m "fix `x`"', 'acceptEdits'), null);
});
