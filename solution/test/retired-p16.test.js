// Session 16, audit B-10: a rule that ended is not silently brought back; remember says when and why it ended.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { main } = require('../lib/cli');

function project(md) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-r16-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}
function nsit(dir, ...argv) {
  const lines = [];
  process.env.CLAUDE_PROJECT_DIR = dir;
  let code;
  try { code = main(argv, (s) => lines.push(s)); } catch (e) { code = e.code || 1; lines.push(String(e.message)); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
  return { code, out: lines.join('\n') };
}
const KEPT = '- Freeze deploys to production, because the payment provider is migrating. (user, 2026-12-01, while planning the release; applies to the whole project) <!-- m:rt16aa -->';
const ARGS = ['remember', '--rule', 'Freeze deploys to production', '--because', 'the payment provider is migrating', '--situation', 'while planning a release', '--role', 'user', '--scope', 'the whole project'];

test('B-10: remembering a rule that ended says when and why it ended, and adds nothing', () => {
  const dir = project(`# app\n\n## Project memory\n\n${KEPT}\n`);
  assert.equal(nsit(dir, 'forget', 'm:rt16aa', '--why', 'the migration finished on 3 Dec').code, 0);
  const r = nsit(dir, ...ARGS);
  assert.equal(r.code, 3, r.out);
  assert.match(r.out, /ended/);
  assert.match(r.out, /\d{4}-\d{2}-\d{2}/);
  assert.match(r.out, /the migration finished on 3 Dec/);
  assert.match(r.out, /--new/);
  assert.doesNotMatch(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /Freeze deploys/);
});

test('B-10: with --new it is kept again', () => {
  const dir = project(`# app\n\n## Project memory\n\n${KEPT}\n`);
  nsit(dir, 'forget', 'm:rt16aa', '--why', 'the migration finished');
  const r = nsit(dir, ...ARGS, '--new');
  assert.equal(r.code, 0, r.out);
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /Freeze deploys/);
});

test('B-10: an unrelated new rule is not held up by the history', () => {
  const dir = project(`# app\n\n## Project memory\n\n${KEPT}\n`);
  nsit(dir, 'forget', 'm:rt16aa', '--why', 'the migration finished');
  const r = nsit(dir, 'remember', '--rule', 'Use pnpm for every install', '--because', 'the lockfile is pnpm-lock.yaml', '--situation', 'while adding a package', '--role', 'user', '--scope', 'the whole project');
  assert.equal(r.code, 0, r.out);
});
