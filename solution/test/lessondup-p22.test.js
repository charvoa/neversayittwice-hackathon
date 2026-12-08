// Session 22, J4a on Haiku (re-run on c1b77c3, 2 of 3): `npm test` failed, `pnpm run test` worked, Claude fixed the stale
// CLAUDE.md test line to `pnpm run test`, then, asked for the lesson, ran `nsit similar` and read the duplicate it listed
// as "already kept". The line never caught `npm test`, so the next session could run it again. Now, while a lesson is
// pending and not yet caught, `nsit similar` listing a duplicate or contradiction is followed by the edit that keeps the
// lesson in that line: `--blocks '<failing form>'`. Asks for one more step; refuses nothing new.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

const LINE = '- Run unit tests with `pnpm run test`, because the script was renamed and package.json pins pnpm. (Claude, 2026-12-08, fixing a stale line; applies to the whole project) <!-- m:4a4cbf -->';
function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-ld22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-ld22-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# plantshop\n\n${LINE}\n`);
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'plantshop', packageManager: 'pnpm@9.0.0', scripts: { test: 'node --test' } }));
  return dir;
}
function ev(dir, name, extra) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(name, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: name, ...extra })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const ctx = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';
const SIMILAR_OUT = 'similar lines (a contradiction or duplicate must be edited in place, not added again):\n  [duplicate] CLAUDE.md:3 m:4a4cbf  Run unit tests with `pnpm run test`, because the script was renamed\n      why: same rule\n\nnext: nsit edit CLAUDE.md:3 --rule \'...\'';
function failThenWork(dir) {
  ev(dir, 'PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: 'npm test' }, error: 'Exit code 1\nError: this project uses pnpm. npm is not supported here (lockfile mismatch).' });
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'pnpm run test' }, tool_response: { stdout: 'ok 1 - formats pence\n# pass 2\n# fail 0\n', stderr: '' } });
}

test('a lesson pending, nsit similar lists a duplicate that does not catch the failing form: the edit with --blocks is asked', () => {
  const dir = project();
  failThenWork(dir);
  const c = ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: "nsit similar 'Use pnpm run test, not npm test'" }, tool_response: { stdout: SIMILAR_OUT, stderr: '' } }));
  assert.match(c, /nsit edit CLAUDE\.md:3 /);
  assert.match(c, /--blocks 'npm test'/);
  assert.match(c, /after a failed command/);
});

test('no lesson pending: nsit similar adds nothing', () => {
  const dir = project();
  assert.equal(ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: "nsit similar 'Use pnpm run test'" }, tool_response: { stdout: SIMILAR_OUT, stderr: '' } })), '');
});

test('a lesson pending, but nsit similar finds nothing to edit: nothing added', () => {
  const dir = project();
  failThenWork(dir);
  assert.doesNotMatch(ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: "nsit similar 'Use pnpm'" }, tool_response: { stdout: 'no similar line: add it with nsit remember.', stderr: '' } })), /--blocks/);
});
