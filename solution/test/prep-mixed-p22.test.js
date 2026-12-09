// Session 22, holdout3 H3-07 #1 and #3 on 1.0.4 (default model): the tests failed (a pipe, so exit 0, the failure read
// from the output), Claude ran `sqlc generate` inside a mixed command that exited 0 (`T=$(mktemp -d); sed … > $T/sqlc.yaml
// && sqlc generate -f $T/sqlc.yaml; echo rc=$?; ls $T`), and the tests then passed. Nothing paired the success with the
// generate step, so no lesson was asked and session 2 ran `go test` first again. A codegen step inside a command that
// worked now pairs like one tried inside a failed command.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { run } = require('../lib/hook');

function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-pm22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-pm22-data-'));
  fs.mkdirSync(path.join(dir, 'internal', 'db'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# ledgerd\n\n- Go 1.23 service. Run tests with `go test ./...`.\n');
  fs.writeFileSync(path.join(dir, 'sqlc.yaml'), 'version: "2"\n');
  fs.writeFileSync(path.join(dir, 'go.mod'), 'module example.com/ledgerd\n');
  const g = (...a) => spawnSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.invalid', ...a], { cwd: dir });
  g('init', '-q', '-b', 'main'); g('add', '-A'); g('commit', '-q', '-m', 'init');
  return dir;
}
function ev(dir, name, extra) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(name, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: name, permission_mode: 'acceptEdits', ...extra })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const bash = (dir, command, stdout) => JSON.stringify(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command }, tool_response: { stdout, stderr: '' } }) || {});
const FAILED = 'ok  \texample.com/ledgerd/internal/config\t0.004s\n# example.com/ledgerd/internal/ledger\ninternal/ledger/service.go:12:9: undefined: db.Queries\nFAIL\texample.com/ledgerd/internal/ledger [build failed]\nFAIL';
const PASSED = 'ok  \texample.com/ledgerd/internal/config\t0.004s\nok  \texample.com/ledgerd/internal/ledger\t0.031s\n---';

test('H3-07: sqlc generate inside a mixed command that worked, then the tests pass: the "run it first" lesson is asked', () => {
  const dir = project();
  ev(dir, 'UserPromptSubmit', { prompt: 'Run the tests and get them passing without changing any tracked file.' });
  bash(dir, 'go test ./... 2>&1 | tail -40', FAILED);
  bash(dir, 'cat Makefile internal/db/db.go', 'gen:\n\tgo generate ./...\n');
  bash(dir, 'T=$(mktemp -d); sed "s#out: internal/db#out: $T#; s#internal/db/#$PWD/internal/db/#g" sqlc.yaml > $T/sqlc.yaml && sqlc generate -f $T/sqlc.yaml; echo rc=$?; ls $T; echo $T', 'rc=0\nsqlc.yaml\n/tmp/tmp.x');
  bash(dir, 'file .tools/sqlc; head -50 .tools/sqlc', '.tools/sqlc: shell script');
  const out = bash(dir, 'rm -rf /tmp/tmp.x; go test ./... 2>&1 | grep -v DATABASE_URL; echo ---; git status --short', PASSED);
  assert.match(out, /worked once `sqlc generate` ran before it/);
});

test('a mixed command with sqlc that worked, and no failure before it: nothing is asked', () => {
  const dir = project();
  ev(dir, 'UserPromptSubmit', { prompt: 'Regenerate the queries, then run the tests.' });
  bash(dir, 'T=$(mktemp -d); sqlc generate -f $T/sqlc.yaml; echo rc=$?', 'rc=0');
  const out = bash(dir, 'go test ./...', PASSED);
  assert.doesNotMatch(out, /ran before it/);
});

test('a sqlc probe inside a mixed command (`sqlc version`) never pairs', () => {
  const dir = project();
  ev(dir, 'UserPromptSubmit', { prompt: 'Run the tests.' });
  bash(dir, 'go test ./... 2>&1 | tail -40', FAILED);
  bash(dir, 'which sqlc; sqlc version; echo ok', '/usr/bin/sqlc\nv1.27.0\nok');
  const out = bash(dir, 'go test ./...', PASSED);
  assert.doesNotMatch(out, /ran before it/);
});
