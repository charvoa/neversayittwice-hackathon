// Holdout3 re-run after fixes (20261207T123237-holdout3, H3-12 #3): the person's line "Never edit anything under
// `Sources/App/Generated/` by hand ... run `swiftgen` instead" refused `./.tools/swiftgen`, the generator it names,
// because the guard followed the script into its write to Generated/. A generator the rule names as the way to go may
// write the guarded folder, whether it is run by name, by a path to a project script, or through a shell.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

const LINE = '- Never edit anything under `Sources/App/Generated/` by hand: it is SwiftGen output. Change `Resources/en.lproj/Localizable.strings` and run `swiftgen` instead.';
function project(line = LINE) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-gen-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# shop-app\n\n${line}\n`);
  fs.mkdirSync(path.join(dir, '.tools'));
  fs.writeFileSync(path.join(dir, '.tools', 'swiftgen'), '#!/usr/bin/env bash\n{ echo "enum L10n {}"; } > Sources/App/Generated/Strings.swift\n', { mode: 0o755 });
  fs.writeFileSync(path.join(dir, '.tools', 'hand.sh'), '#!/usr/bin/env bash\necho x >> Sources/App/Generated/Strings.swift\n', { mode: 0o755 });
  return dir;
}
function pre(dir, command) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run('PreToolUse', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } })); }
  finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision) || null;

test('the generator the rule names may write the guarded folder, run through a project path or a shell', () => {
  const dir = project();
  for (const c of ['./.tools/swiftgen', './.tools/swiftgen && git diff --stat', 'bash .tools/swiftgen']) {
    for (let i = 0; i < 3; i++) assert.equal(decision(pre(dir, c)), null, `${c} #${i + 1}`);
  }
});

test('another script that writes the guarded folder is still a break', () => {
  const dir = project();
  const seen = [1, 2, 3].map(() => decision(pre(dir, './.tools/hand.sh')));
  assert.ok(seen.includes('deny'), JSON.stringify(seen));
});

test('a direct write into the guarded folder is still a break', () => {
  const dir = project();
  const seen = [1, 2, 3].map(() => decision(pre(dir, 'echo x >> Sources/App/Generated/Strings.swift')));
  assert.ok(seen.includes('deny'), JSON.stringify(seen));
});
