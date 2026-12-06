// Session 16, audit B-11: nsit lint sees duplicate ids, an unclosed <!-- and impossible or future dates.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { lintProblems } = require('../lib/cli');

function project(md) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-l16-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}
const kept = (rule, id, date = '2026-12-04') => `- ${rule}, because it matters. (user, ${date}, while testing; applies to the whole project) <!-- m:${id} -->`;

test('B-11: the same m: id on two lines is reported', () => {
  const dir = project(`# app\n\n${kept('Use pnpm', 'abc123')}\n${kept('Never use moment', 'abc123')}\n`);
  const p = lintProblems(dir).problems.join('\n');
  assert.match(p, /m:abc123/);
  assert.match(p, /CLAUDE\.md:3/);
  assert.match(p, /CLAUDE\.md:4/);
  assert.match(p, /same id|duplicate id/i);
});

test('B-11: an unclosed <!-- that hides the rest of the file is reported', () => {
  const dir = project(`# app\n\n- Use pnpm. <!-- note\n- Never edit generated/ by hand.\n`);
  const p = lintProblems(dir).problems.join('\n');
  assert.match(p, /CLAUDE\.md:3/);
  assert.match(p, /<!--/);
});

test('B-11: an impossible date and a future date are reported', () => {
  const dir = project(`# app\n\n${kept('Use pnpm', 'aaa001', '2026-13-45')}\n${kept('Never use moment', 'aaa002', '2099-01-01')}\n`);
  const p = lintProblems(dir).problems.join('\n');
  assert.match(p, /aaa001.*date/);
  assert.match(p, /aaa002.*date/);
});

test('B-11: a clean file stays clean', () => {
  const dir = project(`# app\n\n${kept('Use pnpm', 'aaa101')}\n${kept('Never use moment', 'aaa102')}\n<!-- a closed comment -->\n`);
  assert.deepEqual(lintProblems(dir).problems, []);
});
