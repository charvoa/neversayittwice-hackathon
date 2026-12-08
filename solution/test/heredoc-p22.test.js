// Session 22, holdout3 Sonnet H3-06 #3: Claude wrote a Flyway migration with a heredoc (`cat > …/V3__x.sql <<'EOF'`),
// and the folder rule for db/migration was only shown for Write/Edit, so it never reached it. A Bash command that
// writes a file in the project gets the same folder-rule note (a reminder; nothing more is refused).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

const RULE = { '.claude/rules/memory/migrations.md': '---\npaths:\n  - "src/main/resources/db/migration/**"\n---\n\n- A migration that creates an index CONCURRENTLY needs its own `.sql.conf` with executeInTransaction=false, because Flyway runs it in a transaction otherwise. (user, 2026-12-08, while adding an index; applies to src/main/resources/db/migration) <!-- m:hd22aa -->\n' };
function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-hd22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# app\n');
  for (const [f, t] of Object.entries(RULE)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); }
  fs.mkdirSync(path.join(dir, 'src/main/resources/db/migration'), { recursive: true });
  return dir;
}
function bash(dir, command, session = 's1') {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run('PreToolUse', JSON.stringify({ session_id: session, cwd: dir, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const out = (o) => (o && o.hookSpecificOutput && (o.hookSpecificOutput.additionalContext || o.hookSpecificOutput.permissionDecisionReason)) || '';
const deny = (o) => o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision === 'deny';

test('a heredoc into the migration folder gets that folder\'s rule, once per session, and is not refused', () => {
  const dir = project();
  const cmd = "cat > src/main/resources/db/migration/V3__idx.sql <<'EOF'\nCREATE INDEX CONCURRENTLY idx ON orders (customer_id);\nEOF";
  const first = bash(dir, cmd);
  assert.match(out(first), /folder rules for src\/main\/resources\/db\/migration\/V3__idx\.sql/);
  assert.match(out(first), /executeInTransaction=false/);
  assert.ok(!deny(first));
  assert.doesNotMatch(out(bash(dir, cmd)), /folder rules for/, 'shown once per session');
});

test('reads, writes elsewhere and writes outside the project get no folder note', () => {
  const dir = project();
  assert.doesNotMatch(out(bash(dir, 'cat src/main/resources/db/migration/V1__init.sql')), /folder rules/);
  assert.doesNotMatch(out(bash(dir, "echo x > notes.txt")), /folder rules/);
  assert.doesNotMatch(out(bash(dir, "echo x > /tmp/nsit-hd22-out.sql")), /folder rules/);
});
