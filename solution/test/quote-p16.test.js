// Session 16, audit D-11: a very long rule is not quoted whole in a reminder, a refusal or a folder-rule note.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

function project(md, extra = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-q16-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.mkdirSync(path.join(dir, 'generated'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'generated', 'client.ts'), 'export const V = "v1";\n');
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  for (const [f, t] of Object.entries(extra)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); }
  return dir;
}
function hookIn(dir, event, obj) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(event, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: event, ...obj })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const out = (o) => (o && o.hookSpecificOutput && (o.hookSpecificOutput.additionalContext || o.hookSpecificOutput.permissionDecisionReason)) || '';
const edit = (dir, file) => hookIn(dir, 'PreToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, file), old_string: 'v1', new_string: 'v2' } });
const LONG = ' The generator owns these files and any hand change is lost on the next generation, so keep the change in the schema.'.repeat(32);

test('D-11: a refusal quotes at most ~300 chars of a 3,500-char kept rule and says where the rest is', () => {
  const dir = project(`# app\n\n- Never edit files in generated/ by hand, because \`pnpm gen\` overwrites them.${LONG} (user, 2026-12-04, while changing the API version; applies to the whole project) <!-- m:aaa111 -->\n`);
  const first = out(edit(dir, 'generated/client.ts'));
  const second = out(edit(dir, 'generated/client.ts'));
  for (const t of [first, second]) {
    assert.ok(t.length > 0);
    assert.ok(t.length < 1200, `message is ${t.length} chars`);
    assert.match(t, /…/);
    assert.match(t, /CLAUDE\.md:3/);
  }
});

test('D-11: the person\'s own long line is capped too', () => {
  const dir = project(`# app\n\n- Never edit files in generated/ by hand.${LONG}\n`);
  const t = out(edit(dir, 'generated/client.ts'));
  assert.ok(t.length > 0 && t.length < 1200, `message is ${t.length} chars`);
  assert.match(t, /CLAUDE\.md:3/);
});

test('D-11: a short rule is still quoted whole', () => {
  const dir = project('# app\n\n- Never edit files in generated/ by hand, because `pnpm gen` overwrites them. (user, 2026-12-04, while changing the API version; applies to the whole project) <!-- m:aaa222 -->\n');
  const t = out(edit(dir, 'generated/client.ts'));
  assert.match(t, /"Never edit files in generated\/ by hand"/);
  assert.doesNotMatch(t, /…/);
});

test('D-11: a folder-rule note lists a long line capped', () => {
  const dir = project('# app\n', { '.claude/rules/api.md': `---\npaths:\n  - "src/**"\n---\n\n- Keep handlers thin.${LONG}\n`, 'src/a.ts': 'v1\n' });
  const t = out(edit(dir, 'src/a.ts'));
  assert.match(t, /folder rules for src\/a\.ts/);
  assert.ok(t.length < 800, `note is ${t.length} chars`);
});
