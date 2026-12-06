// Fresh-eyes F4: a ban on a method (`code:toFixed`) must catch `n.toFixed(2)`, and `--blocks-code` takes the forms
// a person writes for a method: `.toFixed(`, `.toFixed()`, `toFixed()`.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const C = require('../lib/content');
const { run } = require('../lib/hook');
const { main } = require('../lib/cli');

const ed = (s) => ['Edit', { file_path: 'src/ui/format.js', old_string: '', new_string: s }, '/nonexistent'];
const hits = (tok, s) => !!C.hit(...ed(s), { code: [tok] });

test('a bare method name matches a method call and a free call', () => {
  for (const tok of ['toFixed', 'toFixed()']) {
    assert.ok(hits(tok, "return '£' + n.toFixed(2);"), tok);
    assert.ok(hits(tok, 'return n?.toFixed(2);'), tok);
    assert.ok(hits(tok, 'return (a + b)\n  .toFixed(2);'), tok);
    assert.ok(hits(tok, 'return toFixed(n);'), tok);
  }
});

test('a method name never matches a longer name, a string or a comment', () => {
  for (const tok of ['toFixed', 'toFixed()', '.toFixed', '.toFixed()']) {
    assert.ok(!hits(tok, 'return n.toFixedLength(2);'), tok);
    assert.ok(!hits(tok, 'return n.mytoFixed(2);'), tok);
    assert.ok(!hits(tok, "const s = 'call toFixed(2) here';"), tok);
    assert.ok(!hits(tok, '// n.toFixed(2) rounds 1.005 down'), tok);
  }
});

test('a leading dot means a method only', () => {
  assert.ok(hits('.toFixed()', 'n.toFixed(2)'));
  assert.ok(hits('.toFixed', 'n.toFixed(2)'));
  assert.ok(!hits('.toFixed()', 'toFixed(n)'));
});

test('dotted names keep their meaning', () => {
  assert.ok(hits('console.log', 'console.log(x)'));
  assert.ok(hits('Date.now()', 'const t = Date.now();'));
  assert.ok(!hits('Date.now()', 'const t = myDate.now();'));
});

test('isCodeToken takes a method written with a leading dot', () => {
  assert.ok(C.isCodeToken('.toFixed()'));
  assert.ok(C.isCodeToken('.toFixed'));
  assert.ok(!C.isCodeToken('.env'));
  assert.ok(!C.isCodeToken('.eslintrc.json'));
});

test('--blocks-code accepts .toFixed( / .toFixed() / toFixed() and stores one clean form', () => {
  for (const [given, kept] of [['.toFixed(', '.toFixed()'], ['.toFixed()', '.toFixed()'], ['toFixed()', 'toFixed()'], ['toFixed(', 'toFixed()'], ['toFixed', 'toFixed']]) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-method-'));
    process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
    fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# app\n');
    process.env.CLAUDE_PROJECT_DIR = dir;
    const out = [];
    try {
      const code = main(['remember', '--role', 'user', '--rule', 'Format money with Intl.NumberFormat, never with toFixed',
        '--because', 'toFixed rounds 1.005 down and drops thousands separators', '--situation', 'while fixing the money formatter',
        '--blocks-code', given], (s) => out.push(s));
      assert.equal(code, 0, `${given}: ${out.join('\n')}`);
      const t = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
      assert.ok(t.includes(` code:${kept} -->`), `${given}: ${t}`);
      // end to end: the kept line says never, so the first edit that adds n.toFixed(2) is refused
      const o = run('PreToolUse', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'PreToolUse', tool_name: 'Edit',
        tool_input: { file_path: path.join(dir, 'src/ui/format.js'), old_string: 'return x;', new_string: "return '£' + n.toFixed(2);" } }));
      assert.equal(o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision, 'deny', `${given}: ${JSON.stringify(o)}`);
    } finally { delete process.env.CLAUDE_PROJECT_DIR; }
  }
});
