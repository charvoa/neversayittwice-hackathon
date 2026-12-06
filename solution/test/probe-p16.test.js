// Session 16, audit D-7: looking a banned tool up (command -v, which, type, --version, --help) is never refused.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

function project(md) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-p16-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}
function bash(dir, command) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run('PreToolUse', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision;
const KEPT = '- Never use `npm`, use `pnpm`, because the lockfile is pnpm-lock.yaml. (user, 2026-12-04, while installing a package; applies to the whole project) <!-- m:npm001 -->';

for (const c of ['command -v npm', 'which npm', 'type npm', 'type -a npm', 'whereis npm', 'npm --version', 'npm -v', 'npm --help', 'command -v npm && echo yes', 'hash npm 2>/dev/null || echo missing']) {
  test(`D-7: "${c}" is not refused by a kept npm ban`, () => {
    const dir = project(`# app\n\n${KEPT}\n`);
    assert.notEqual(decision(bash(dir, c)), 'deny', 'first');
    assert.notEqual(decision(bash(dir, c)), 'deny', 'second');
  });
}

test('D-7: the ban still holds for a real npm call, also after a look-up', () => {
  const dir = project(`# app\n\n${KEPT}\n`);
  bash(dir, 'command -v npm');
  assert.equal(decision(bash(dir, 'npm install lodash')), 'deny');
  assert.equal(decision(bash(dir, 'command -v npm && npm install lodash')), 'deny');
});
