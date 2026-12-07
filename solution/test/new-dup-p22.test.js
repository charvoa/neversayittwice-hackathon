// Session 22 (roadmap item 2): `--new` overrides a contradiction, never a duplicate. A Haiku run of the long
// project ended with the same rule kept twice because `--new` skipped every check.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { main } = require('../lib/cli');

function project(md) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-p22-')));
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
const KEPT = '- Use pnpm for every install, because the lockfile is pnpm-lock.yaml and npm rewrites it. (user, 2026-12-01, after a broken CI install; applies to the whole project) <!-- m:nd22aa -->';
const md = () => `# app\n\n## Project memory\n\n${KEPT}\n`;
const count = (dir) => (fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8').match(/Use pnpm for every install/g) || []).length;

test('a duplicate is refused even with --new, and the refusal says it repeats a line and to edit it', () => {
  const dir = project(md());
  const r = nsit(dir, 'remember', '--rule', 'Use pnpm for every install', '--because', 'the lockfile is pnpm-lock.yaml and npm rewrites it',
    '--situation', 'when CI broke again', '--role', 'user', '--scope', 'the whole project', '--new');
  assert.equal(r.code, 3, r.out);
  assert.match(r.out, /repeats/);
  assert.match(r.out, /nsit edit CLAUDE\.md:5/);
  assert.doesNotMatch(r.out, /again with --new/);
  assert.equal(count(dir), 1);
});

test('a contradiction with --new is kept (the person really changed their mind elsewhere)', () => {
  const dir = project(md());
  const r = nsit(dir, 'remember', '--rule', 'Never use pnpm, use npm', '--because', 'the new CI image only ships npm',
    '--situation', 'moving CI images', '--role', 'user', '--scope', 'the whole project', '--new');
  assert.equal(r.code, 0, r.out);
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /Never use pnpm, use npm/);
});

test('without --new a contradiction is refused and offers --new; a duplicate is refused without offering it', () => {
  const dir = project(md());
  const c = nsit(dir, 'remember', '--rule', 'Never use pnpm, use npm', '--because', 'the new CI image only ships npm',
    '--situation', 'moving CI images', '--role', 'user', '--scope', 'the whole project');
  assert.equal(c.code, 3, c.out);
  assert.match(c.out, /contradicts/);
  assert.match(c.out, /--new/);
  const d = nsit(dir, 'remember', '--rule', 'Use pnpm for every install', '--because', 'the lockfile is pnpm-lock.yaml and npm rewrites it',
    '--situation', 'when CI broke again', '--role', 'user', '--scope', 'the whole project');
  assert.equal(d.code, 3, d.out);
  assert.doesNotMatch(d.out, /--new/);
});
