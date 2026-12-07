// Holdout3 H3-03 (approved fix B, session 20): a rule can end when a file's content changes ("no match statements
// while we support Python 3.9" ends once pyproject.toml no longer says >=3.9). Two kinds: file_contains=<path>:<text>
// (ends once the file contains the text) and file_lacks=<path>:<text> (ends once it no longer does). File ends are also
// checked right after an edit or a Bash command, not only at session start.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const C = require('../lib/conditions');
const { run } = require('../lib/hook');

const kept = (ends) => `- Do not use match statements, because Python 3.9 cannot parse them. (user, 2026-12-07, while adding a command; applies to the whole project) <!-- m:aaa111 ends:${ends} -->`;
function project(claude, pyproject = '[project]\nname = "hookshot"\nrequires-python = ">=3.9"\n') {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-fe-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# hookshot\n\n## Project memory\n\n${claude}\n`);
  fs.writeFileSync(path.join(dir, 'pyproject.toml'), pyproject);
  return dir;
}
const hook = (dir, ev, body) => {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(ev, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: ev, ...body })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
};
const ctx = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';

test('B: file_contains and file_lacks parse, keep their text and read as plain words', () => {
  const a = C.parseSpec('file_lacks=pyproject.toml:>=3.9');
  assert.deepEqual([a.kind, a.value], ['file_lacks', 'pyproject.toml:>=3.9']);
  assert.match(C.describe(a), /pyproject\.toml no longer contains ">=3\.9"/);
  const b = C.parseSpec('file_contains=pyproject.toml:requires-python = ">=3.10"');
  assert.match(C.describe(b), /pyproject\.toml contains "requires-python = ">=3\.10""/);
});

test('B: evaluate reads the file; spaces in the text match, a missing file decides nothing', () => {
  const dir = project('# none');
  assert.equal(C.evaluate(dir, C.parseSpec('file_lacks=pyproject.toml:>=3.9')).met, false);
  assert.equal(C.evaluate(dir, C.parseSpec('file_contains=pyproject.toml:requires-python = ">=3.10"')).met, false);
  fs.writeFileSync(path.join(dir, 'pyproject.toml'), '[project]\nrequires-python = ">=3.10"\n');
  assert.equal(C.evaluate(dir, C.parseSpec('file_lacks=pyproject.toml:>=3.9')).met, true);
  assert.equal(C.evaluate(dir, C.parseSpec('file_contains=pyproject.toml:requires-python = ">=3.10"')).met, true);
  assert.equal(C.evaluate(dir, C.parseSpec('file_lacks=setup.cfg:>=3.9')).met, null);
});

test('B: validate refuses no text, a path outside the project, a comment closer, and a condition already true', () => {
  const dir = project('# none');
  assert.equal(C.validate(dir, C.parseSpec('file_lacks=pyproject.toml')).ok, false);
  assert.equal(C.validate(dir, C.parseSpec('file_lacks=pyproject.toml:')).ok, false);
  assert.equal(C.validate(dir, C.parseSpec('file_lacks=../x.toml:3.9')).ok, false);
  assert.equal(C.validate(dir, C.parseSpec('file_contains=pyproject.toml:a-->b')).ok, false);
  assert.equal(C.validate(dir, C.parseSpec('file_contains=pyproject.toml:>=3.9')).ok, false, 'already true');
  assert.equal(C.validate(dir, C.parseSpec('file_lacks=pyproject.toml:>=3.9')).ok, true);
});

test('B: the kept line round-trips through its comment', () => {
  const dir = project(kept('file_lacks=pyproject.toml:>=3.9'));
  assert.deepEqual(C.endsOf(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8').split('\n').find((l) => l.includes('m:aaa111'))), { kind: 'file_lacks', value: 'pyproject.toml:>=3.9' });
});

test('B, H3-03 shape: the rule ends right after the edit that bumps requires-python, in the same session', () => {
  const dir = project(kept('file_lacks=pyproject.toml:>=3.9'));
  hook(dir, 'SessionStart', { source: 'startup' });
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /m:aaa111/, 'still applies');
  fs.writeFileSync(path.join(dir, 'pyproject.toml'), '[project]\nname = "hookshot"\nrequires-python = ">=3.10"\n');
  const o = hook(dir, 'PostToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, 'pyproject.toml'), old_string: '>=3.9', new_string: '>=3.10' }, tool_response: {} });
  assert.doesNotMatch(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /m:aaa111/);
  assert.match(ctx(o), /no longer contains ">=3\.9"/);
  assert.match(fs.readFileSync(path.join(dir, '.claude', 'memory', 'HISTORY.md'), 'utf8'), /match statements/);
});

test('B: the rule also ends right after a Bash command that changes the file', () => {
  const dir = project(kept('file_lacks=pyproject.toml:>=3.9'));
  hook(dir, 'SessionStart', { source: 'startup' });
  fs.writeFileSync(path.join(dir, 'pyproject.toml'), '[project]\nrequires-python = ">=3.11"\n');
  hook(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: "sed -i '' 's/>=3.9/>=3.11/' pyproject.toml" }, tool_response: { stdout: '', stderr: '' } });
  assert.doesNotMatch(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /m:aaa111/);
});

test('B: an edit that does not meet the condition keeps the rule', () => {
  const dir = project(kept('file_lacks=pyproject.toml:>=3.9'));
  hook(dir, 'SessionStart', { source: 'startup' });
  fs.writeFileSync(path.join(dir, 'pyproject.toml'), '[project]\nname = "hookshot2"\nrequires-python = ">=3.9"\n');
  hook(dir, 'PostToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, 'pyproject.toml'), old_string: 'hookshot', new_string: 'hookshot2' }, tool_response: {} });
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /m:aaa111/);
});

test('B: a rule kept mid-session with a file end is checked after the next edit, before any new full sweep', () => {
  const dir = project('# none yet');
  hook(dir, 'SessionStart', { source: 'startup' }); // no file ends yet: the post-edit check is off
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# hookshot\n\n## Project memory\n\n${kept('file_lacks=pyproject.toml:>=3.9')}\n`);
  hook(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: "nsit remember --rule 'Do not use match statements' --because 'Python 3.9 cannot parse them' --situation 'adding a command' --role user --ends 'file_lacks=pyproject.toml:>=3.9'" }, tool_response: { stdout: 'kept m:aaa111', stderr: '' } });
  fs.writeFileSync(path.join(dir, 'pyproject.toml'), '[project]\nrequires-python = ">=3.10"\n');
  hook(dir, 'PostToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, 'pyproject.toml'), old_string: '>=3.9', new_string: '>=3.10' }, tool_response: {} });
  assert.doesNotMatch(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /m:aaa111/);
});
