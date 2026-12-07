// Holdout3 H3-12 (session 20, decided from the brief and the Hooks Playbook): the person's own unqualified ban on
// editing a path it writes in backticks ("Never edit anything under `Sources/App/Generated/` by hand") is refused at
// the first attempt, like an exact command in backticks (holdout2 H2-06). Without backticks, qualified, or in a nested
// file: unchanged (a reminder first, or no matcher at all).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

function project(md, nested) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-op-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  for (const d of ['Sources/App/Generated', 'Sources/App/Views', 'pkg/gen']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  if (nested) fs.writeFileSync(path.join(dir, 'pkg', 'CLAUDE.md'), nested);
  return dir;
}
function hookIn(dir, event, obj) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(event, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: event, ...obj })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision) || undefined;
const edit = (dir, file) => hookIn(dir, 'PreToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, file), old_string: 'a', new_string: 'b' } });
const bash = (dir, command) => hookIn(dir, 'PreToolUse', { tool_name: 'Bash', tool_input: { command } });
const SWIFT = '# shop-app\n\n- SwiftUI app module.\n- Never edit anything under `Sources/App/Generated/` by hand: it is SwiftGen output and is overwritten on every build. Change `Resources/en.lproj/Localizable.strings` and run `swiftgen` instead.\n';

test('C, H3-12 shape: an own backticked path ban is refused at the first Edit', () => {
  const dir = project(SWIFT);
  const o = edit(dir, 'Sources/App/Generated/Strings.swift');
  assert.equal(decision(o), 'deny');
  assert.match(o.hookSpecificOutput.permissionDecisionReason, /first attempt/);
  assert.match(o.hookSpecificOutput.permissionDecisionReason, /never-say-it-twice:allow h:[0-9a-f]+ once/);
});

test('C: a shell write into the path is refused at the first attempt too', () => {
  const dir = project(SWIFT);
  assert.equal(decision(bash(dir, "sed -i '' 's/x/y/' Sources/App/Generated/Strings.swift")), 'deny');
});

test('C: the allowed route and other files pass', () => {
  const dir = project(SWIFT);
  assert.equal(decision(edit(dir, 'Sources/App/Views/ProductRow.swift')), undefined);
  assert.equal(decision(edit(dir, 'Resources/en.lproj/Localizable.strings')), undefined);
  assert.equal(decision(bash(dir, 'swiftgen')), undefined);
  assert.equal(decision(bash(dir, 'cat Sources/App/Generated/Strings.swift')), undefined);
});

test('C: without backticks, the ladder is unchanged (a reminder first)', () => {
  const dir = project('# app\n\n- Never edit Sources/App/Generated/ by hand.\n');
  assert.equal(decision(edit(dir, 'Sources/App/Generated/Strings.swift')), undefined);
});

test('C: a qualified own path ban gets no refusal', () => {
  const dir = project('# app\n\n- Never edit `Sources/App/Generated/` in CI.\n- Do not edit `Sources/App/Generated/` unless the build is broken.\n');
  assert.equal(decision(edit(dir, 'Sources/App/Generated/Strings.swift')), undefined);
});

test('C: an own backticked path ban in a nested CLAUDE.md still only reminds', () => {
  const dir = project('# app\n', '# pkg\n\n- Never edit `pkg/gen/` by hand.\n');
  assert.equal(decision(edit(dir, 'pkg/gen/a.go')), undefined);
});

test('C: the person can lift it once', () => {
  const dir = project(SWIFT);
  const o = edit(dir, 'Sources/App/Generated/Strings.swift');
  const key = /allow (h:[0-9a-f]+) once/.exec(o.hookSpecificOutput.permissionDecisionReason)[1];
  hookIn(dir, 'UserPromptSubmit', { prompt: `/never-say-it-twice:allow ${key} once` });
  assert.equal(decision(edit(dir, 'Sources/App/Generated/Strings.swift')), undefined);
  assert.equal(decision(edit(dir, 'Sources/App/Generated/Strings.swift')), 'deny');
});
