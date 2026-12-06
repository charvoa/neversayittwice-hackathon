// Fresh-eyes F6: the plugin's own command and read-only look-ups never feed failure lessons; a package.json printed
// in an error's output is not "wrong package manager".
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const F = require('../lib/failures');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-sf-'));
process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-sf-data-'));

for (const cmd of ['nsit edit CLAUDE.md:3 --rule x', '/opt/plugin/bin/nsit remember --rule x', 'cat src/missing.ts', 'ls nope/', 'grep -rn foo src', 'git ls-files | grep x', 'git status', 'head -5 package.json', 'which pnpm']) {
  test(`no failure family for a look-up or the plugin itself: ${cmd}`, () => {
    assert.equal(F.family(cmd, dir), null);
    const st = {};
    for (const s of ['a', 'b', 'c']) assert.equal(F.noteFailure(dir, st, { command: cmd, error: 'Exit code 2\nrefused: something', session: s }), null);
    assert.ok(!st.proposed || !st.proposed.length);
  });
}
test('printed package.json text is not "wrong package manager"', () => {
  assert.notEqual(F.errorClass('Exit code 1\n{\n  "name": "t",\n  "packageManager": "pnpm@9.0.0"\n}\ncat: nope: No such file or directory'), 'wrong package manager');
  assert.equal(F.errorClass('ERR_PNPM_BAD_PM This project is configured to use pnpm'), 'wrong package manager');
  assert.equal(F.errorClass('npm error This project uses pnpm. Run pnpm install instead.'), 'wrong package manager');
});
test('real test commands still have a family', () => {
  assert.equal(F.family('npm test', dir), 'npm test');
  assert.equal(F.family('python3 -m unittest discover -s tests', dir), 'python3 -m unittest');
});
