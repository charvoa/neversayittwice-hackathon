// Session 22 final validation, holdout3 H3-07 #1 on Sonnet: `go test` failed, then a command that succeeded ran
// `.tools/sqlc generate -f $d.yaml` (a temp config pointing at the project) next to looks (`echo`, `ls`, `cat`, `wc`),
// then `go test` passed. No lesson was asked: a successful prep step behind a shell variable was dropped, while the same
// step in a failing command was kept without its `$` arguments. Now both are kept the same way (`.tools/sqlc generate`).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

const GO_FAIL = '# example.com/ledgerd/internal/ledger\ninternal/ledger/service.go:9:13: undefined: db.Queries\nFAIL\texample.com/ledgerd/internal/ledger [build failed]\nFAIL\n';
const GO_OK = 'ok  \texample.com/ledgerd/internal/config\t0.004s\nok  \texample.com/ledgerd/internal/ledger\t0.031s\n';
function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-pv22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-pv22-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# ledgerd\n');
  return dir;
}
function ev(dir, name, extra) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(name, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: name, ...extra })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const ctx = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';

const D = 'd=/var/folders/x/T/tmp.7ETAn2BI13';
test('a codegen step behind a shell variable in a successful command, then the failed command passes: the lesson is asked', () => {
  const dir = project();
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'go test ./... 2>&1 | head -50' }, tool_response: { stdout: GO_FAIL, stderr: '' } });
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'd=$(mktemp -d); sed "s#out: internal/db#out: $d#" sqlc.yaml > $d.yaml; sed -i \'\' "s#internal/db/#$PWD/internal/db/#" $d.yaml; .tools/sqlc generate -f $d.yaml && ls $d && cat $d/db.go; echo $d' }, tool_response: { stdout: '/tmp/x', stderr: 'cat: /tmp/x/db.go: No such file or directory' } });
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: `${D}; .tools/sqlc generate -f $d.yaml; echo "exit=$?"; ls -la $d; cat internal/db/query.sql | head -30; wc -c internal/db/queries.sql.go` }, tool_response: { stdout: 'exit=0', stderr: '' } });
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'ls -la internal/db; cat internal/db/queries.sql.go; file .tools/sqlc' }, tool_response: { stdout: 'x', stderr: '' } });
  const c = ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'go test ./... 2>&1 | grep -v DATABASE_URL; git status --short' }, tool_response: { stdout: GO_OK, stderr: '' } }));
  assert.match(c, /`go test` failed here/);
  assert.match(c, /`\.tools\/sqlc generate`/);
  assert.doesNotMatch(c, /\$d/);
});

test('a successful command behind a shell variable with no codegen step pairs nothing', () => {
  const dir = project();
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'go test ./...' }, tool_response: { stdout: GO_FAIL, stderr: '' } });
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: `${D}; ls -la $d; cat $d/x` }, tool_response: { stdout: 'x', stderr: '' } });
  assert.doesNotMatch(ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'go test ./...' }, tool_response: { stdout: GO_OK, stderr: '' } })), /Keep the lesson/);
});

// Review of c1b77c3 (helper agent): in one chain (`sqlc generate -f $T.yaml && go test`) the `$` step was still dropped.
test('a codegen step behind a shell variable in the same chain as the passing command: the lesson is asked', () => {
  const dir = project();
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'go test ./...' }, tool_response: { stdout: GO_FAIL, stderr: '' } });
  const c = ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'T=$(mktemp -d); .tools/sqlc generate -f $T.yaml && go test ./...' }, tool_response: { stdout: GO_OK, stderr: '' } }));
  assert.match(c, /`\.tools\/sqlc generate`/);
  assert.doesNotMatch(c, /\$T/);
});
