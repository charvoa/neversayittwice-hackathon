// Session 22, holdout3 H3-07 Haiku #2: the lesson "Run `.tools/sqlc generate` before `go test ./...`" was already kept
// (CLAUDE.local.md), the next session ran the bare test, then `./.tools/sqlc generate && go test ./...`, and the plugin
// asked for the same lesson again. A kept line that names both the step and the command covers it: no ask, no block.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

const GO_FAIL = '# example.com/ledgerd/internal/ledger\ninternal/ledger/service.go:9:13: undefined: db.Queries\nFAIL\texample.com/ledgerd/internal/ledger [build failed]\nFAIL\n';
const GO_OK = 'ok  \texample.com/ledgerd/internal/config\t0.004s\nok  \texample.com/ledgerd/internal/ledger\t0.031s\n';

function project(local) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-pk22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-pk22-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# ledgerd\n\n- Go 1.23 service. Run tests with `go test ./...`.\n');
  if (local) fs.writeFileSync(path.join(dir, 'CLAUDE.local.md'), `# Local\n\n## Project memory\n\n${local}\n`);
  return dir;
}
function session(dir, second) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  const ev = (name, extra) => run(name, JSON.stringify({ session_id: 's2', cwd: dir, hook_event_name: name, ...extra }));
  try {
    ev('PostToolUse', { tool_name: 'Bash', tool_input: { command: 'go test ./... 2>&1 | tail -40' }, tool_response: { stdout: GO_FAIL, stderr: '' } });
    const o = ev('PostToolUse', { tool_name: 'Bash', tool_input: { command: second }, tool_response: { stdout: GO_OK, stderr: '' } });
    const s = ev('Stop', { last_assistant_message: 'Green once generated.' });
    return { ctx: (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '', stop: s };
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const KEPT = '- Run `.tools/sqlc generate` before `go test ./...` on a fresh checkout, because the generated internal/db/queries.sql.go is git-ignored. (Claude, after a failed command, 2026-12-07, running the Go tests; applies to the whole project) <!-- m:b243e7 -->';

test('a kept "run X before Y" line covers the same pair: not asked again, no Stop block', () => {
  for (const second of ['./.tools/sqlc generate && go test ./... 2>&1 | tail -40', '.tools/sqlc generate && go test ./...']) {
    const r = session(project(KEPT), second);
    assert.doesNotMatch(r.ctx, /Keep the lesson/, second);
    assert.equal(r.stop, null, second);
  }
});

test('without that line, or with a line about another step, the lesson is still asked', () => {
  const r = session(project(null), './.tools/sqlc generate && go test ./...');
  assert.match(r.ctx, /Keep the lesson/);
  const other = session(project('- Run `make lint` before `git push`, because CI lints. (user, 2026-12-07, pushing; applies to the whole project) <!-- m:aa11bb -->'), 'sqlc generate && go test ./...');
  assert.match(other.ctx, /Keep the lesson/);
});
