// Session 20, review F1: instruction files have a ~200-line budget (Proxify "Writing CLAUDE.md": "The 200-Line Budget";
// job 5: "Keep the files short"). nsit lint reports a file over it; session start asks Claude, once, to propose a shorter
// file to the person. The plugin changes nothing by itself.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { lintProblems } = require('../lib/cli');
const sessionStart = require('../lib/events/sessionStart');
const size = require('../lib/size');

function project(md) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-s20-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}
const body = (n) => '# app\n\n' + Array.from({ length: n - 2 }, (_, i) => `## Part ${i}`).join('\n') + '\n';
const ctx = (dir, source = 'startup') => sessionStart({ source, session_id: 's1' }, { dir }).hookSpecificOutput.additionalContext;

test('F1: a 200-line file is within budget, 201 is over', () => {
  assert.deepEqual(size.longFiles(project(body(200))), []);
  const over = size.longFiles(project(body(201)));
  assert.equal(over.length, 1);
  assert.equal(over[0].file, 'CLAUDE.md');
  assert.equal(over[0].lines, 201);
});

test('F1: nsit lint reports a file over 200 lines', () => {
  const p = lintProblems(project(body(240))).problems.join('\n');
  assert.match(p, /CLAUDE\.md is 240 lines/);
  assert.match(p, /200/);
});

test('F1: nsit lint stays clean on a short file', () => {
  assert.deepEqual(lintProblems(project(body(50))).problems, []);
});

test('F1: session start asks Claude to propose a shorter file, once, and to change nothing without the person', () => {
  const dir = project(body(240));
  const first = ctx(dir);
  assert.match(first, /CLAUDE\.md is 240 lines/);
  assert.match(first, /nsit move/);
  assert.match(first, /until the user agrees|without asking/);
  assert.doesNotMatch(ctx(dir), /240 lines/);
});

test('F1: the reminder comes back only when the file has grown by 50 more lines', () => {
  const dir = project(body(240));
  ctx(dir);
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), body(260));
  assert.doesNotMatch(ctx(dir), /lines; instruction files/);
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), body(290));
  assert.match(ctx(dir), /CLAUDE\.md is 290 lines/);
});

test('F1: no size reminder on resume or after compaction', () => {
  const dir = project(body(240));
  assert.doesNotMatch(ctx(dir, 'resume'), /240 lines/);
  assert.doesNotMatch(ctx(dir, 'compact'), /240 lines/);
});

test('F1: a trailing blank line is not counted', () => {
  const dir = project(body(200) + '\n\n');
  assert.deepEqual(size.longFiles(dir), []);
});

test('F1: a long nested or path-scoped file (loaded only in its folder) gets no session start reminder, but lint reports it', () => {
  const dir = project('# app\n');
  fs.mkdirSync(path.join(dir, 'pkg'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'pkg', 'CLAUDE.md'), body(300));
  fs.mkdirSync(path.join(dir, '.claude', 'rules'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude', 'rules', 'api.md'), '---\npaths: ["api/**"]\n---\n' + body(300));
  assert.doesNotMatch(ctx(dir), /lines; instruction files/);
  const p = lintProblems(dir).problems.join('\n');
  assert.match(p, /pkg\/CLAUDE\.md is 300 lines/);
  assert.match(p, /\.claude\/rules\/api\.md is 30\d lines/);
});

test('F1: CLAUDE.local.md and an unscoped rule file load every session and get the reminder', () => {
  const dir = project('# app\n');
  fs.writeFileSync(path.join(dir, 'CLAUDE.local.md'), body(230));
  fs.mkdirSync(path.join(dir, '.claude', 'rules'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude', 'rules', 'style.md'), body(220));
  const c = ctx(dir);
  assert.match(c, /CLAUDE\.local\.md is 230 lines/);
  assert.match(c, /\.claude\/rules\/style\.md is 220 lines/);
});
