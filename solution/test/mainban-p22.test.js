// Session 22, holdout3 Sonnet H3-11 #3: "Never commit directly to `main`" gave no guard (a place qualifier, "to main",
// drops a line's matcher), so a plain `git commit` on main went through. A ban on committing to a named branch now
// guards `git commit` only while that branch is checked out, refused at the first attempt (new refusal, named in its
// commit). Commits on other branches, `git switch -c x && git commit`, and read-only git are untouched.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const G = require('../lib/guard');
const { run } = require('../lib/hook');

function project(line) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-mb22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# app\n\n${line}\n`);
  const git = (...a) => spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...a], { encoding: 'utf8' });
  git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-qm', 'init');
  return { dir, git };
}
function bash(dir, command) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run('PreToolUse', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision;
const reason = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecisionReason) || '';

const OWN = ['- Never commit directly to `main`: open a branch and a merge request.', '- Do not commit to main.', '- Never commit on the master branch.'];

test('the person\'s own "never commit to main": git commit on main is refused at once, with the branch route', () => {
  for (const line of OWN) {
    const branch = /master/.test(line) ? 'master' : 'main';
    const { dir, git } = project(line);
    if (branch === 'master') git('branch', '-m', 'master');
    const r = bash(dir, 'git add src && git commit -m "fix typo"');
    assert.equal(decision(r), 'deny', line);
    assert.match(reason(r), /never-say-it-twice/);
    assert.match(reason(r), /git switch -c/);
  }
});

test('commits on another branch, branching first, and read-only git go through', () => {
  const { dir, git } = project(OWN[0]);
  assert.notEqual(decision(bash(dir, 'git switch -c fix/typo && git commit -am "fix typo"')), 'deny');
  assert.notEqual(decision(bash(dir, 'git checkout -b fix/typo; git commit -m x')), 'deny');
  for (const c of ['git log --oneline -3', 'git status', 'git diff main', 'git switch -c feat/x']) assert.ok(!decision(bash(dir, c)), c);
  git('switch', '-q', '-c', 'feat/x');
  assert.ok(!decision(bash(dir, 'git commit -m "on a branch"')));
});

test('a kept line saying the same is refused at once too; push and other place-qualified lines keep no guard', () => {
  const { dir } = project('## Project memory\n\n- Never commit directly to `main`, because main deploys on every commit. (user, 2026-12-08, after a broken deploy; applies to the whole project) <!-- m:mb22aa -->');
  assert.equal(decision(bash(dir, 'git commit -m x')), 'deny');
  assert.deepEqual(G.derive('Never `git push` to main; open a merge request.', '/nonexistent', { own: true }), { bash: [], paths: [] });
  assert.deepEqual(G.derive('Never commit with --no-verify in CI.', '/nonexistent', { own: true }), { bash: [], paths: [] });
});
