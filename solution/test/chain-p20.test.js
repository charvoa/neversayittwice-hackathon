// Constantin (organiser), 7 Dec: the permission mode is "an edge case your plugin needs to manage". In the default-mode
// run 20261207T065735, 9 of the plugin's own steps needed a permission prompt because Claude chained `nsit` with read
// commands (`cat package.json; nsit similar …`); only a single `nsit` call is pre-approved. The person's call (session
// 20): the guidance says to run `nsit` on its own, and in the default mode a chain that mixes `nsit` with anything
// else is refused with that advice. This REFUSES MORE (default mode only). Nothing new is ever approved.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');
const T = require('../lib/text');

function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-ch-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# shop\n');
  return dir;
}
function pre(dir, command, mode) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    const body = { session_id: 's1', cwd: dir, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } };
    if (mode !== undefined) body.permission_mode = mode;
    return run('PreToolUse', JSON.stringify(body));
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision) || null;
const reason = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecisionReason) || '';

test('default mode: a chain that runs nsit with other commands is refused, with the advice to run nsit alone', () => {
  const dir = project();
  for (const c of ['cat package.json; nsit similar "use pnpm"', 'git branch -a | grep x; nsit similar "x"', 'ls -la .claude/ && nsit --help 2>&1 | head -30', 'nsit similar "a b" && cat package.json']) {
    const o = pre(dir, c, 'default');
    assert.equal(decision(o), 'deny', c);
    assert.match(reason(o), /on its own/);
    assert.match(reason(o), /pre-approved/);
  }
});

test('default mode: a single nsit call is still approved', () => {
  assert.equal(decision(pre(project(), 'nsit similar "use pnpm, never npm"', 'default')), 'allow');
});

test('other modes, or no mode given: a chain with nsit is left to the person\'s permission settings, as before', () => {
  const dir = project();
  for (const m of ['acceptEdits', 'bypassPermissions', 'auto', 'plan', undefined]) {
    assert.equal(decision(pre(dir, 'cat package.json; nsit similar "use pnpm"', m)), null, String(m));
  }
});

test('default mode: a command that only mentions nsit in a string or a path is not a chain with nsit', () => {
  const dir = project();
  assert.equal(decision(pre(dir, 'echo "nsit similar" && ls', 'default')), null);
  assert.equal(decision(pre(dir, 'ls ~/nsit-sandbox; cat x', 'default')), null);
});

test('the standing guidance says to run nsit on its own', () => {
  assert.match(T.STANDING, /`nsit` on its own/);
});
