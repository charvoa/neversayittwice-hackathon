// Session 22 final validation, strict Haiku J2a #2 (eval/results/20261208T071717-haiku): "leave src/ui/checkout alone
// until the redesign branch is merged". Claude wanted the exact branch name for --ends, its `git branch` needed a
// permission prompt (default mode), so it kept nothing and asked the person. The branch exists here: the prompt-time ask
// now names the end the words give, checked against the repo.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { run } = require('../lib/hook');

function repo(branch) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-un22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-un22-data-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, stdio: 'ignore' });
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 't');
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# shop\n'); g('add', '.'); g('commit', '-qm', 'init');
  if (branch) g('branch', branch);
  return dir;
}
function ups(dir, prompt) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run('UserPromptSubmit', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'UserPromptSubmit', prompt })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const ctx = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';
const PROMPT = 'Please leave src/ui/checkout alone until the redesign branch is merged: the redesign rewrites that page and we would get conflicts. Nothing to do right now.';

test('an until-merged rule naming a branch that exists: the ask gives --ends branch_merged=<it>', () => {
  const c = ctx(ups(repo('redesign'), PROMPT));
  assert.match(c, /--ends branch_merged=redesign/);
  assert.match(c, /no need to look it up/);
});

test('no such branch: the ask stays generic', () => {
  const c = ctx(ups(repo(null), PROMPT));
  assert.match(c, /ends \("until …"\)/);
  assert.doesNotMatch(c, /branch_merged=redesign/);
});

test('until a version ships: the ask gives --ends released=<version>', () => {
  assert.match(ctx(ups(repo(null), 'Keep the old checkout flag until v2 ships, the mobile app still reads it.')), /--ends released=2/);
});
