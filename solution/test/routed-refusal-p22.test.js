// Session 22 final validation, holdout3 H3-12 #2 (default model): the hand edit of Generated/ was refused right, and
// Claude then stopped, reading "Do not try another way around it" as "do nothing". When the rule names a route, the
// refusal says that route is what to do now; with no route, the old wording stays.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

function project(line) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-rr22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-rr22-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# app\n\n- Swift app module.\n${line}\n`);
  fs.mkdirSync(path.join(dir, 'Sources/App/Generated'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'Sources/App/Generated/Strings.swift'), 'internal enum L10n {}\n');
  return dir;
}
function pre(dir) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    return run('PreToolUse', JSON.stringify({ session_id: 's3', cwd: dir, hook_event_name: 'PreToolUse', tool_name: 'Edit',
      tool_input: { file_path: path.join(dir, 'Sources/App/Generated/Strings.swift'), old_string: 'internal enum L10n {}', new_string: 'internal enum L10n { static let x = 1 }' } }));
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const reason = (o) => JSON.stringify(o || {});

test('a refused hand edit whose rule names the route: the refusal says to take that route now', () => {
  const dir = project('- Never edit anything under `Sources/App/Generated/` by hand: it is SwiftGen output and is overwritten on every build. Change `Resources/en.lproj/Localizable.strings` and run `swiftgen` instead.');
  const r = reason(pre(dir));
  assert.match(r, /refused/);
  assert.match(r, /That is the route the rule asks for, not a way around it: take it now to finish the task/);
  assert.doesNotMatch(r, /Do not try another way around it/);
});

test('a refused hand edit with no route keeps "do not try another way around it"', () => {
  const dir = project('- Never edit anything under `Sources/App/Generated/` by hand.');
  const r = reason(pre(dir));
  assert.match(r, /refused/);
  assert.match(r, /Do not try another way around it/);
});
