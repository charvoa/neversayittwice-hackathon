// Session 22, holdout3 Haiku H3-10-2: a read-only command (`cat .claude/memory/HISTORY.md | head -50 … 2>/dev/null`) was
// refused as "writes into an instruction file": any `>` anywhere counted. Now only the real write targets count.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const sh = require('../lib/shell');

test('reads of instruction files with redirects elsewhere are not writes', () => {
  for (const c of ['cat .claude/memory/HISTORY.md | head -50 2>/dev/null', 'cat CLAUDE.md 2>&1 | head', 'grep foo CLAUDE.md > out.txt', 'wc -l CLAUDE.md >/dev/null']) {
    assert.equal(sh.writesInstructionFile(c), false, c);
  }
});

test('real writes to instruction files still are', () => {
  for (const c of ['echo x >> CLAUDE.md', 'tee -a .claude/rules/memory/a.md < x', 'sed -i "" s/a/b/ CLAUDE.md', 'cp x.md CLAUDE.md',
    'perl -pi -e s/a/b/ CLAUDE.md', 'dd if=x of=CLAUDE.md', 'cat notes > CLAUDE.local.md', 'mv x .claude/rules/memory/y.md']) {
    assert.equal(sh.writesInstructionFile(c), true, c);
  }
});
