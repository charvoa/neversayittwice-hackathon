// Fresh-eyes F7: a failure lesson Claude was asked for and did not keep (a one-off, a broken script) is not asked
// for again when the same failure and the same working form come back, in this session or a later one.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

function setup() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-f7-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# app\n');
  return dir;
}
const ctx = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';

test('a declined lesson is asked once, not again after the same pair comes back', () => {
  const dir = setup();
  process.env.CLAUDE_PROJECT_DIR = dir;
  const ev = (name, obj, sid) => run(name, JSON.stringify({ session_id: sid, cwd: dir, hook_event_name: name, ...obj }));
  const pair = (sid) => {
    ev('PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: 'npm test' }, error: 'Exit code 1\nthis project uses pnpm' }, sid);
    return ev('PostToolUse', { tool_name: 'Bash', tool_input: { command: 'pnpm test' }, tool_response: { stdout: '# pass 2\n# fail 0', stderr: '' } }, sid);
  };
  const stop = (sid, msg) => ev('Stop', { stop_hook_active: false, last_assistant_message: msg }, sid);
  try {
    assert.match(ctx(pair('s1')), /--blocks 'npm test'/, 'asked the first time');
    assert.equal(stop('s1', 'Tests pass with pnpm.').decision, 'block');
    // Claude answers that it is a one-off and keeps nothing
    assert.equal(stop('s1', 'This was a one-off; no lesson to keep.'), null);
    // the same pair again, same session and a new one: not asked again, Stop does not block
    assert.doesNotMatch(ctx(pair('s1')), /failed here/);
    assert.equal(stop('s1', 'Done.'), null);
    ev('SessionStart', { source: 'startup' }, 's2');
    assert.doesNotMatch(ctx(pair('s2')), /failed here/);
    assert.equal(stop('s2', 'Done.'), null);
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
});

test('another failing form is still asked for after one was declined', () => {
  const dir = setup();
  process.env.CLAUDE_PROJECT_DIR = dir;
  const ev = (name, obj) => run(name, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: name, ...obj }));
  try {
    ev('PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: 'npm test' }, error: 'Exit code 1\nthis project uses pnpm' });
    ev('PostToolUse', { tool_name: 'Bash', tool_input: { command: 'pnpm test' }, tool_response: { stdout: 'ok', stderr: '' } });
    ev('Stop', { last_assistant_message: 'ok' });
    ev('Stop', { last_assistant_message: 'one-off' });
    ev('PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: 'yarn build' }, error: 'Exit code 1\nthis project uses pnpm' });
    const r = ev('PostToolUse', { tool_name: 'Bash', tool_input: { command: 'pnpm build' }, tool_response: { stdout: 'ok', stderr: '' } });
    assert.match(ctx(r), /--blocks 'yarn build'/);
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
});
