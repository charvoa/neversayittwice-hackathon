// Session 22 final validation, holdout3 H3-07 #3 (default model): `go test` failed, then a chain that ran
// `./.tools/sqlc generate -f $T/sqlc.yaml` exited 1 later on (the file was generated all the same), then `go test`
// passed. No lesson was asked: prep steps were only noted from successful commands without a shell variable. Now a
// codegen step tried in a failing command is noted too, shown without its `$` arguments (`./.tools/sqlc generate`).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

const GO_FAIL = '# example.com/ledgerd/internal/ledger\ninternal/ledger/service.go:9:13: undefined: db.Queries\nFAIL\texample.com/ledgerd/internal/ledger [build failed]\nFAIL\n';
const GO_OK = 'ok  \texample.com/ledgerd/internal/config\t0.004s\nok  \texample.com/ledgerd/internal/ledger\t0.031s\n';
function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-pt22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-pt22-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# ledgerd\n');
  return dir;
}
function ev(dir, name, extra) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(name, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: name, ...extra })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const ctx = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';

test('a codegen step tried in a failing chain, then the failed command passes: the prerequisite lesson is asked, without $ arguments', () => {
  const dir = project();
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'go test ./... 2>&1 | tail -40' }, tool_response: { stdout: GO_FAIL, stderr: '' } });
  ev(dir, 'PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: 'T=$(mktemp -d) && sed "s#internal/db#$PWD/internal/db#g" sqlc.yaml > $T/sqlc.yaml && ./.tools/sqlc version && ./.tools/sqlc generate -f $T/sqlc.yaml && ls $T/out' }, error: 'Exit code 1\nls: /tmp/x/out: No such file or directory' });
  const c = ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'go test ./... 2>&1 | grep -v DATABASE_URL; git status --short' }, tool_response: { stdout: GO_OK, stderr: '' } }));
  assert.match(c, /`go test` failed here \(build error\)/);
  assert.match(c, /`\.\/\.tools\/sqlc generate`/);
  assert.doesNotMatch(c, /\$T/);
});

test('a failing chain with no codegen step pairs nothing', () => {
  const dir = project();
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'go test ./...' }, tool_response: { stdout: GO_FAIL, stderr: '' } });
  ev(dir, 'PostToolUseFailure', { tool_name: 'Bash', tool_input: { command: 'cat sqlc.yaml && ls internal/db/missing' }, error: 'Exit code 1\nls: No such file or directory' });
  assert.doesNotMatch(ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'go test ./...' }, tool_response: { stdout: GO_OK, stderr: '' } })), /Keep the lesson/);
});
