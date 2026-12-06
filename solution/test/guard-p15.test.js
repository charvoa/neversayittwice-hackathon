// Session 15, audit D-4, D-5, D-6.
//   D-4 an exception line ("You may edit `generated/overrides.ts`") wins over the broader ban for that file.
//   D-5 a kept ban that holds only somewhere ("on shared branches") gets no matcher from its words and is never hard.
//   D-6 paths in a Bash command are read from the hook's cwd, not the project root (monorepos).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

function project(md) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-g15-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  for (const d of ['generated', 'packages/api/generated', 'sub']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  fs.writeFileSync(path.join(dir, 'generated', 'client.ts'), 'export const V = "v1";\n');
  fs.writeFileSync(path.join(dir, 'generated', 'overrides.ts'), 'export const O = "v1";\n');
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}
function hookIn(dir, event, obj, cwd = dir) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(event, JSON.stringify({ session_id: 's1', cwd, hook_event_name: event, ...obj })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision;
const context = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';
const bash = (dir, command, cwd) => hookIn(dir, 'PreToolUse', { tool_name: 'Bash', tool_input: { command } }, cwd);
const edit = (dir, file) => hookIn(dir, 'PreToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, file), old_string: 'v1', new_string: 'v2' } });

const KEPT_GEN = '- Never edit files in generated/ by hand, because `pnpm gen` overwrites them. (user, 2026-12-04, while changing the API version; applies to the whole project) <!-- m:bbb222 -->';

test('D-4: a kept exception for one file wins over the folder ban; the rest of the folder stays guarded', () => {
  const dir = project(`# app\n\n${KEPT_GEN}\n- You may edit \`generated/overrides.ts\` by hand, because pnpm gen never writes it. (tech lead, 2026-12-05, while adding an override; applies to the whole project) <!-- m:ccc999 -->\n`);
  assert.notEqual(decision(edit(dir, 'generated/overrides.ts')), 'deny', 'the exception');
  assert.doesNotMatch(context(edit(dir, 'generated/overrides.ts')), /breaks a project rule/);
  assert.equal(decision(edit(dir, 'generated/client.ts')), 'deny', 'the ban still holds for other files');
});

test('D-4: the person\'s own exception line counts too ("generated/overrides.ts can be edited")', () => {
  const dir = project(`# app\n\n${KEPT_GEN}\n\n- \`generated/overrides.ts\` can be edited by hand: it is not regenerated.\n`);
  assert.notEqual(decision(edit(dir, 'generated/overrides.ts')), 'deny');
  assert.equal(decision(edit(dir, 'generated/client.ts')), 'deny');
});

test('D-5: "never run `git push --force` on shared branches" is not refused on a feature branch', () => {
  const dir = project('# app\n\n- Never run `git push --force` on shared branches, because it rewrites other people\'s history. (user, 2026-12-04, while rebasing; applies to the whole project) <!-- m:ddd444 -->\n');
  assert.notEqual(decision(bash(dir, 'git push --force origin feat/login')), 'deny', 'first try');
  assert.notEqual(decision(bash(dir, 'git push --force origin feat/login')), 'deny', 'second try');
});

test('D-5: an explicit matcher on a qualified kept rule is kept but never hard: reminder first', () => {
  const dir = project('# app\n\n- Never run `git push --force` on shared branches, because it rewrites other people\'s history. (user, 2026-12-04, while rebasing; applies to the whole project) <!-- m:eee555 bash:git+push+--force -->\n');
  const first = bash(dir, 'git push --force origin main');
  assert.notEqual(decision(first), 'deny');
  assert.match(context(first), /m:eee555/);
});

test('D-5: an unqualified kept ban is still hard', () => {
  const dir = project('# app\n\n- Never run `git push --force`, because it rewrites other people\'s history. (user, 2026-12-04, while rebasing; applies to the whole project) <!-- m:fff666 -->\n');
  assert.equal(decision(bash(dir, 'git push --force origin feat/login')), 'deny');
});

test('D-6: a write from a package folder to its own generated/ is not the root generated/', () => {
  const dir = project(`# app\n\n${KEPT_GEN}\n`);
  const r = bash(dir, 'echo x > generated/client.ts', path.join(dir, 'packages/api'));
  assert.notEqual(decision(r), 'deny');
  assert.doesNotMatch(context(r), /bbb222/);
});

test('D-6: a write from a subfolder to ../generated/ is caught', () => {
  const dir = project(`# app\n\n${KEPT_GEN}\n`);
  assert.equal(decision(bash(dir, 'echo x > ../generated/client.ts', path.join(dir, 'sub'))), 'deny');
});
