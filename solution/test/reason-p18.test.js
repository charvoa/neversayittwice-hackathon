// Fresh-eyes F10: a reason that says nothing ("ok", "yes") or only repeats the rule is refused by remember/edit,
// and nsit lint reports a kept line that has one.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { main, lintProblems, weakReason } = require('../lib/cli');

const weak = [
  ['Use pnpm for installs', 'ok'],
  ['Use pnpm for installs', 'yes'],
  ['Use pnpm for installs', 'Okay.'],
  ['Use pnpm for installs', 'because'],
  ['Use pnpm for installs', 'I said so'],
  ['Use pnpm for installs', 'it is'],
  ['Use pnpm for installs', 'use pnpm for installs'],
  ['Use pnpm for installs', 'we use pnpm'],
  ['Never call toFixed on money amounts', 'never call toFixed'],
  ['Write commit messages in English', 'commit messages must be in English'],
];
const fine = [
  ['Use pnpm for installs', "the lockfile is pnpm's"],
  ['Use pnpm for installs', 'npm resolves different versions'],
  ['Never edit generated/ by hand', 'pnpm gen overwrites it'],
  ['Write commit messages in English', 'the Copenhagen team does not read French'],
  ['Keep personal data out of logs', 'GDPR'],
  ['Run the tests with the in-memory database', 'the real one is shared with staging'],
  ['Never call toFixed on money amounts', 'toFixed rounds 1.005 down'],
];

for (const [rule, why] of weak) test(`weak: "${why}" for "${rule}"`, () => assert.ok(weakReason(why, rule)));
for (const [rule, why] of fine) test(`fine: "${why}" for "${rule}"`, () => assert.equal(weakReason(why, rule), null));

function project(md) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-r18-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}

test('remember refuses a weak reason and says what a reason is', () => {
  const dir = project('# app\n');
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    for (const why of ['ok', 'yes', 'we use pnpm']) {
      const out = [];
      let code;
      try { code = main(['remember', '--role', 'user', '--rule', 'Use pnpm for installs', '--because', why, '--situation', 'while adding a dependency'], (s) => out.push(s)); } catch (e) { code = e.code; out.push(e.message); }
      assert.equal(code, 2, `${why}: ${out.join('\n')}`);
      assert.match(out.join('\n'), /--because/);
    }
    assert.doesNotMatch(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /pnpm/);
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
});

test('nsit lint reports a kept line whose reason is weak, and not a good one', () => {
  const dir = project('# app\n\n## Project memory\n\n' +
    '- Use pnpm for installs, because ok. (user, 2026-12-04, while adding a dependency; applies to the whole project) <!-- m:aaa001 -->\n' +
    '- Write commit messages in English, because commit messages must be in English. (user, 2026-12-04, while committing; applies to the whole project) <!-- m:aaa002 -->\n' +
    "- Never edit generated/ by hand, because pnpm gen overwrites it. (user, 2026-12-04, while fixing types; applies to the whole project) <!-- m:aaa003 -->\n");
  const p = lintProblems(dir).problems.join('\n');
  assert.match(p, /m:aaa001.*reason/);
  assert.match(p, /m:aaa002.*reason/);
  assert.doesNotMatch(p, /aaa003/);
});
