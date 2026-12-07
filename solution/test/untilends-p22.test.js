// Session 22 final validation, Haiku J2c #1 #3: "Until we ship v2, keep the v1 response shape" was kept with
// "until v2 ships" in its rule or situation but no --ends, so the rule never retired. remember now refuses a rule whose
// rule or situation says it ends ("until …") without --ends, with the forms; --ends none keeps it with no end.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { main } = require('../lib/cli');

function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-ue22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-ue22-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# shop\n');
  fs.writeFileSync(path.join(dir, 'package.json'), '{"name":"shop","version":"1.4.0"}\n');
  return dir;
}
function nsit(dir, ...argv) {
  const lines = [];
  process.env.CLAUDE_PROJECT_DIR = dir;
  let code;
  try { code = main(argv, (s) => lines.push(s)); } catch (e) { code = e.code || 1; lines.push(String(e.message)); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
  return { code, out: lines.join('\n') };
}
const base = ['--because', 'the mobile app still parses it', '--role', 'user', '--scope', 'the whole project'];

test('an "until" rule without --ends is refused with the forms, in the rule or the situation', () => {
  for (const [rule, situation] of [['Keep the v1 response shape unchanged until v2 ships', 'planning the API'],
    ['Keep the v1 response shape unchanged', 'user said to leave it alone until v2 ships; nothing to change now']]) {
    const dir = project();
    const r = nsit(dir, 'remember', '--rule', rule, '--situation', situation, ...base);
    assert.equal(r.code, 2, r.out);
    assert.match(r.out, /--ends/);
    assert.match(r.out, /released=/);
    assert.match(r.out, /--ends none/);
    assert.doesNotMatch(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /v1 response/);
  }
});

test('with --ends, or --ends none, or no end in the words: kept', () => {
  const dir = project();
  assert.equal(nsit(dir, 'remember', '--rule', 'Keep the v1 response shape unchanged until v2 ships', '--situation', 'planning', ...base, '--ends', 'released=2.0.0').code, 0);
  assert.equal(nsit(dir, 'remember', '--rule', 'Wait until CI is green before merging', '--situation', 'review', ...base, '--ends', 'none').code, 0);
  assert.equal(nsit(dir, 'remember', '--rule', 'Use pnpm for installs', '--situation', 'setting up', ...base).code, 0);
});
