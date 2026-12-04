// P1 (review of 4 Dec), small ones: CRLF frontmatter, HISTORY.md written before a line is removed, and no credential
// in the paths kept from a subagent prompt.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const store = require('../lib/store');
const moment = require('../lib/moment');

function project(files) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-small-')));
  for (const [f, t] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    if (t === null) fs.mkdirSync(path.join(dir, f), { recursive: true }); else fs.writeFileSync(path.join(dir, f), t);
  }
  return dir;
}

test('a rule file with CRLF line ends keeps its paths: and its frontmatter is not read as rules', () => {
  const dir = project({ '.claude/rules/api.md': '---\r\npaths:\r\n  - "src/api/**"\r\n---\r\n\r\n- Validate input with Zod.\r\n' });
  const e = store.entries(dir);
  assert.equal(e.length, 1, JSON.stringify(e));
  assert.deepEqual(e[0].paths, ['src/api/**']);
});

test('when HISTORY.md cannot be written, the line is not removed', () => {
  const dir = project({ 'CLAUDE.md': '# x\n\n- Use pnpm.\n', '.claude/memory/HISTORY.md': null });
  assert.throws(() => store.forget(dir, 'CLAUDE.md:3', { why: 'x' }));
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /- Use pnpm\./);
  assert.throws(() => store.replace(dir, 'CLAUDE.md:3', '- Use npm.', { why: 'x' }));
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /- Use pnpm\./);
});

test('paths kept from a subagent prompt never hold a credential', () => {
  const tok = 'gh' + 'p_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8';
  const st = {};
  moment.noteAgent(st, 'Fix src/api/orders.ts and check https://x' + ':' + tok + '@git.example.invalid/a/b and src/' + tok + '/x.ts');
  const kept = JSON.stringify(st.agents);
  assert.ok(!kept.includes(tok.slice(4, 20)), kept);
  assert.ok(kept.includes('src/api/orders.ts'));
});
