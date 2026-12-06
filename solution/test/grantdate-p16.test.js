// Session 16, audit C-6: a grant dated in the future (written by hand into the cache) is not honoured.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');
const state = require('../lib/state');

test('C-6: an allow with a future date is ignored; the rule is still refused', () => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-gd16-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# app\n\n- Never run `prisma migrate reset`, because it wipes the shared dev data. (user, 2026-12-04, while resetting the db; applies to the whole project) <!-- m:gd16aa -->\n');
  state.save(dir, { allow: { 'm:gd16aa': { at: Date.now() + 365 * 86400000 } } });
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    const o = run('PreToolUse', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command: 'prisma migrate reset' } }));
    assert.equal(o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision, 'deny');
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
});
