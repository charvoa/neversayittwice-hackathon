// Holdout3 H3-07 (approved fix A, session 20): a command fails because a generate/build/install step was not run, and
// works once that step runs first (`sqlc generate && go test ./...`, or `make gen` then `go test`). The lesson is
// "run X before Y", without a matcher (Y itself is the right command). Compile errors are a "build error", not a test failure.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const F = require('../lib/failures');
const { run } = require('../lib/hook');

const GO_FAIL = '=== RUN   TestLoad\n--- PASS: TestLoad (0.00s)\nok  \texample.com/ledgerd/internal/config\t0.004s\n' +
  '# example.com/ledgerd/internal/ledger\ninternal/ledger/service.go:9:13: undefined: db.Queries\n' +
  'FAIL\texample.com/ledgerd/internal/ledger [build failed]\nFAIL\n';
const GO_OK = 'ok  \texample.com/ledgerd/internal/config\t0.004s\nok  \texample.com/ledgerd/internal/ledger\t0.031s\n';
const GO_TEST_FAIL = '--- FAIL: TestSum (0.00s)\n    sum_test.go:9: got 3, want 4\nFAIL\nFAIL\texample.com/x\t0.002s\nFAIL\n';

function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-p20-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# ledgerd\n');
  return dir;
}
const ctx = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';

// steps: [command, stdout] for a Bash success (exit 0), [command, null, error] for a failure, ['EDIT', file] for an edit.
function session(dir, steps, last = 'All green.') {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    const out = [];
    for (const [command, stdout, error] of steps) {
      if (command === 'EDIT') {
        out.push(run('PostToolUse', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'PostToolUse', tool_name: 'Edit', tool_input: { file_path: path.join(dir, stdout), old_string: 'a', new_string: 'b' }, tool_response: {} })));
      } else if (error) {
        out.push(run('PostToolUseFailure', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'PostToolUseFailure', tool_name: 'Bash', tool_input: { command }, error })));
      } else {
        out.push(run('PostToolUse', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command }, tool_response: { stdout, stderr: '' } })));
      }
    }
    out.push(run('Stop', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'Stop', last_assistant_message: last })));
    return out;
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}

test('A: compile errors are a build error, a failing assertion stays a test failure', () => {
  assert.equal(F.errorClass(GO_FAIL), 'build error');
  assert.equal(F.errorClass('src/main.rs\nerror: could not compile `moneyfmt` due to 2 previous errors'), 'build error');
  assert.equal(F.errorClass('[ERROR] /app/src/Main.java:[12,5] cannot find symbol'), 'build error');
  assert.equal(F.errorClass(GO_TEST_FAIL), 'test failure');
  assert.equal(F.outputFailure('go test ./... 2>&1 | tail -40', { stdout: GO_FAIL, stderr: '' }), 'build error');
});

test('A, H3-07 shape: go test fails behind a pipe, then `sqlc generate && go test` works: the prerequisite lesson is asked, without a matcher', () => {
  const dir = project();
  const o = session(dir, [['go test ./... 2>&1 | tail -40', GO_FAIL], ['sqlc generate && ls internal/db && go test ./... 2>&1 | tail -20; git status --short', GO_OK]]);
  const c = ctx(o[1]);
  assert.match(c, /`go test` failed here \(build error\)/);
  assert.match(c, /`sqlc generate`/);
  assert.match(c, /before/);
  assert.match(c, /nsit remember/);
  assert.doesNotMatch(c, /--blocks/, 'go test itself is the right command');
  assert.equal(o[2].decision, 'block', 'Stop asks once if nothing was kept');
});

test('A: the prerequisite as its own command between the failure and the success counts too', () => {
  const dir = project();
  const o = session(dir, [['go test ./...', null, 'Exit code 1\n' + GO_FAIL], ['make gen', 'ok\n'], ['go test ./...', GO_OK]]);
  assert.match(ctx(o[2]), /`make gen`[^]*before[^]*`go test`|before[^]*`go test`[^]*`make gen`/);
});

test('A: a code edit between failure and success is a fix in the code, not a prerequisite', () => {
  const dir = project();
  const o = session(dir, [['go test ./...', null, 'Exit code 1\n' + GO_FAIL], ['make gen', 'ok\n'], ['EDIT', 'internal/ledger/service.go'], ['go test ./...', GO_OK]]);
  assert.doesNotMatch(ctx(o[3]), /failed here/);
});

test('A: a failing assertion fixed after a build step is not a prerequisite lesson', () => {
  const dir = project();
  const o = session(dir, [['go test ./...', null, 'Exit code 1\n' + GO_TEST_FAIL], ['go build ./... && go test ./...', GO_OK]]);
  assert.doesNotMatch(ctx(o[1]), /failed here/);
});

test('A: a read-only look-up before the command is not a prerequisite', () => {
  const dir = project();
  const o = session(dir, [['go test ./...', null, 'Exit code 1\n' + GO_FAIL], ['ls internal/db && cat sqlc.yaml && go test ./...', GO_OK]]);
  assert.doesNotMatch(ctx(o[1]), /failed here/);
});

test('A: a declined prerequisite lesson is not asked for again', () => {
  const dir = project();
  const steps = [['go test ./...', null, 'Exit code 1\n' + GO_FAIL], ['sqlc generate && go test ./...', GO_OK]];
  const o = session(dir, steps);
  assert.match(ctx(o[1]), /failed here/);
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { run('Stop', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'Stop', last_assistant_message: 'A one-off.' })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
  const again = session(dir, steps);
  assert.doesNotMatch(ctx(again[1]), /failed here/);
});

test('A: generate-like steps in other stacks are prerequisites', () => {
  for (const pre of ['go generate ./...', 'npx prisma generate', 'bundle exec rake i18n:build', 'protoc --go_out=. api.proto', 'buf generate', 'npm install', 'pnpm install']) {
    const dir = project();
    const o = session(dir, [['go test ./...', null, 'Exit code 1\n' + GO_FAIL], [`${pre} && go test ./...`, GO_OK]]);
    assert.match(ctx(o[1]), /failed here/, pre);
  }
});

// Holdout3 re-run after fixes (20261207T123237-holdout3, H3-07 #2): Claude tried sqlc in a temp copy
// (`d=$(mktemp -d) && cp sqlc.yaml $d/ …`) before `make gen && go test`; that write outside the project counted as an
// edit of the code, so the lesson was dropped. Only writes into the project count.
test('A: a write into a temp folder between failure and success is not a fix in the code', () => {
  const dir = project();
  const o = session(dir, [['go test ./...', null, 'Exit code 1\n' + GO_FAIL],
    ['d=$(mktemp -d) && cp sqlc.yaml $d/ && mkdir -p $d/internal/db && (cd $d && sqlc generate -f sqlc.yaml); ls $d', 'queries.sql.go\n'],
    ['make gen && git status --short && go test ./...', GO_OK]]);
  assert.match(ctx(o[2]), /failed here/);
  assert.match(ctx(o[2]), /`make gen`/);
});

test('A: a write into the project between failure and success still means the fix was in the code', () => {
  const dir = project();
  const o = session(dir, [['go test ./...', null, 'Exit code 1\n' + GO_FAIL],
    ["sed -i '' 's/Queries/Q/' internal/ledger/service.go", ''],
    ['make gen && go test ./...', GO_OK]]);
  assert.doesNotMatch(ctx(o[2]), /failed here/);
});

// Same re-run, H3-07 #1 and #2: the suggested step named a temp path (`-f $T/sqlc.yaml`), useless next session, and
// Claude read the lesson as blocking `go test`. A step behind a shell variable is not offered; the ask says it blocks nothing.
test('A: a prerequisite that names a shell variable is not offered as the lesson', () => {
  const dir = project();
  const o = session(dir, [['go test ./...', null, 'Exit code 1\n' + GO_FAIL], ['./.tools/sqlc generate -f $T/sqlc.yaml', 'ok\n'], ['go test ./...', GO_OK]]);
  assert.doesNotMatch(ctx(o[2]), /\$T/);
});

test('A: the prerequisite ask says the lesson blocks nothing', () => {
  const dir = project();
  const o = session(dir, [['go test ./...', null, 'Exit code 1\n' + GO_FAIL], ['make gen && go test ./...', GO_OK]]);
  assert.match(ctx(o[1]), /blocks nothing/);
});

// H3-07 re-run on the last fixes (20261207T132450-holdout3, #3): `make gen 2>&1 | tail -20; git status --short; ls
// internal/db` was not noted as a prep step because of the read-only `git status` in it, so no lesson was asked.
test('A: read-only git and look-ups chained with the prep step still note it', () => {
  const dir = project();
  const o = session(dir, [['go test ./... 2>&1 | tail -40', GO_FAIL], ['make gen 2>&1 | tail -20; git status --short; ls internal/db', 'go generate ./...\n'],
    ['go test ./... 2>&1 | grep -v DATABASE_URL | tail -30; git status --short', GO_OK]]);
  assert.match(ctx(o[2]), /`make gen`[^]*before[^]*`go test`/);
});

test('A: a git command that changes the tree is not a look-up', () => {
  const dir = project();
  const o = session(dir, [['go test ./...', null, 'Exit code 1\n' + GO_FAIL], ['make gen; git checkout -- internal/ledger/service.go', ''], ['go test ./...', GO_OK]]);
  assert.doesNotMatch(ctx(o[2]), /failed here/);
});
