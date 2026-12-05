// Audit D-2: the generator a rule names as the way to go ("they come from `pnpm gen`") is not refused when its
// script writes into the guarded folder. Audit D-3: undoing a hand edit by restoring the committed or staged copy
// (`git checkout -- f`, `git restore f`) is not a break and never escalates. Writing older content
// (`git checkout HEAD~1 -- f`, `git restore --source v1 f`) and scripts the rule does not name stay caught.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const SW = require('../lib/shellwrites');
const { run } = require('../lib/hook');

const KEPT = '- Never edit `generated/` by hand, because they come from `pnpm gen`. (user, 2026-12-05, while changing the API client; applies to the whole project) <!-- m:ddd444 -->';
const OWN = '- Never edit `generated/` by hand; they come from `pnpm gen`.';
function project(line) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-gen-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.mkdirSync(path.join(dir, 'generated'));
  fs.writeFileSync(path.join(dir, 'generated', 'client.ts'), 'export const V = 1;\n');
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), line.includes('m:') ? `# app\n\n## Project memory\n\n${line}\n` : `# app\n\n${line}\n`);
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'app', scripts: { gen: 'node gen.js > generated/client.ts', build: 'node build.js > generated/bundle.js' } }));
  return dir;
}
function hookIn(dir, event, obj) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(event, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: event, ...obj })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const out = (o) => (o && o.hookSpecificOutput) || {};
const bash = (dir, command) => out(hookIn(dir, 'PreToolUse', { tool_name: 'Bash', tool_input: { command } }));
const edit = (dir) => out(hookIn(dir, 'PreToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, 'generated/client.ts'), old_string: '1', new_string: '2' } }));

for (const [kind, line] of [['kept', KEPT], ['own', OWN]]) {
  test(`${kind}: after a hand edit, the named generator and an undo are neither refused nor reminded`, () => {
    const dir = project(line);
    edit(dir); // first break: a reminder (own) or a refusal (kept, hard)
    for (const cmd of ['pnpm gen', 'pnpm run gen', 'git checkout -- generated/client.ts', 'git restore generated/client.ts', 'git checkout HEAD -- generated/client.ts', 'git restore --staged --worktree generated/client.ts', 'pnpm gen', 'git checkout -- generated/client.ts']) {
      const o = bash(dir, cmd);
      assert.equal(o.permissionDecision, undefined, `${cmd}: ${o.permissionDecisionReason}`);
      assert.doesNotMatch(o.additionalContext || '', /generated/, cmd);
    }
  });

  test(`${kind}: a script the rule does not name and an older-revision restore are still caught`, () => {
    for (const cmd of ['pnpm build', 'git checkout HEAD~1 -- generated/client.ts', 'git restore --source v1 generated/client.ts', 'echo x > generated/client.ts', 'pnpm gen && echo x >> generated/client.ts']) {
      const dir = project(line);
      edit(dir);
      const o = bash(dir, cmd);
      assert.ok(o.permissionDecision === 'deny' || /generated/.test(o.additionalContext || ''), cmd);
    }
  });
}

test('writeTargets still reports what an undo writes; undo:false leaves it out', () => {
  assert.deepEqual(SW.writeTargets('git checkout -- generated/client.ts'), ['generated/client.ts']);
  assert.deepEqual(SW.writeTargets('git checkout -- generated/client.ts', { undo: false }), []);
  assert.deepEqual(SW.writeTargets('git restore generated/client.ts', { undo: false }), []);
  assert.deepEqual(SW.writeTargets('git checkout @ -- generated/client.ts', { undo: false }), []);
  assert.deepEqual(SW.writeTargets('git checkout HEAD~1 -- generated/client.ts', { undo: false }), ['generated/client.ts']);
  assert.deepEqual(SW.writeTargets('git restore -s main generated/client.ts', { undo: false }), ['generated/client.ts']);
  assert.deepEqual(SW.writeTargets('git restore --source=HEAD~2 generated/client.ts', { undo: false }), ['generated/client.ts']);
});
