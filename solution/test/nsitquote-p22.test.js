// Session 22, final validation (strict Haiku, 8 permission prompts for the plugin's own steps):
// - `nsit similar 'Use pnpm; the lockfile is pnpm's'`: the apostrophe closes the quote, the command is not one clean
//   nsit call, nothing approves it and the person gets a prompt. Now refused with the fix (’ or reword).
// - `cd <dir> && nsit edit …`: refused as a chain in the default mode, a turn lost. A cd with a plain path changes
//   nothing on disk: `cd <path> && <one nsit call>` is pre-approved like the nsit call alone. Nothing else is.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-q22-')));
fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# app\n');
process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-q22-data-'));
function pre(command, mode = 'default') {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    const o = run('PreToolUse', JSON.stringify({ session_id: 's', hook_event_name: 'PreToolUse', cwd: dir, permission_mode: mode, tool_name: 'Bash', tool_input: { command }, tool_use_id: 't' }));
    return (o && o.hookSpecificOutput) || {};
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}

test('cd to a plain path, then one nsit call: pre-approved, in every mode', () => {
  for (const mode of ['default', 'acceptEdits', 'dontAsk']) {
    for (const c of [`cd ${dir} && nsit similar 'Use pnpm'`, `cd packages/emails && nsit edit CLAUDE.md:3 --rule 'Run x' --because 'y && z'`, `cd '${dir}' && nsit lint`]) {
      assert.equal(pre(c, mode).permissionDecision, 'allow', `${mode}: ${c}`);
    }
  }
});

test('anything more than cd + one nsit call is not approved', () => {
  for (const c of [`cd "$(pwd)" && nsit similar 'x'`, 'cd `pwd` && nsit similar x', `cd ${dir}; nsit similar 'x'`,
    `cd ${dir} && nsit similar 'x' && rm -rf build`, `cd ${dir} && cat CLAUDE.md && nsit lint`, `cd ${dir} || nsit lint`, `cd $HOME && nsit lint`]) {
    assert.notEqual(pre(c).permissionDecision, 'allow', c);
  }
});

test('an nsit call whose quote is left open by an apostrophe is refused with the fix, alone or after cd', () => {
  for (const c of ["nsit similar 'Use pnpm, never npm; the lockfile is pnpm's'", `cd ${dir} && nsit remember --rule 'Use pnpm' --because 'it's the lockfile'`]) {
    const o = pre(c, 'acceptEdits');
    assert.equal(o.permissionDecision, 'deny', c);
    assert.match(o.permissionDecisionReason, /apostrophe/);
    assert.match(o.permissionDecisionReason, /’/);
  }
});
