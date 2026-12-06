// Session 16, audit E-4: a move that cannot remove the line from its old file leaves it in one file only.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const store = require('../lib/store');

const KEPT = '- Keep handlers thin, because logic belongs in services. (user, 2026-12-04, while adding a route; applies to src/api/**) <!-- m:mv16aa -->';

test('E-4: when the old file cannot be written, the move is undone: the line stays where it was, nowhere else', { skip: process.getuid && process.getuid() === 0 }, () => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-mv16-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# app\n\n## Project memory\n\n${KEPT}\n`);
  for (const d of ['.claude/memory', '.claude/rules/memory', 'src/api']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  fs.chmodSync(dir, 0o555); // CLAUDE.md can no longer be replaced; .claude/ still can be written
  let err = null;
  try { store.move(dir, 'm:mv16aa', ['src/api/**']); } catch (e) { err = e; } finally { fs.chmodSync(dir, 0o755); }
  assert.ok(err, 'the move reports the failure');
  const where = store.entries(dir).filter((e) => e.id === 'mv16aa').map((e) => e.file);
  assert.deepEqual(where, ['CLAUDE.md']);
  const hist = store.readText(dir, store.HISTORY) || '';
  assert.doesNotMatch(hist, /moved from/);
});
