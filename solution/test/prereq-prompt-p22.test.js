// Session 22 Haiku re-run, holdout3 H3-07 #1: session 1 kept "Run `make gen` before `go test ./...`" (CLAUDE.local.md),
// and session 2, asked to "run the tests", ran `go test ./...` first on purpose and failed. A refusal at that moment
// would be a failed run too, so the lesson is shown when the prompt asks for its job, before any command runs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

const LESSON = '- Run `make gen` before `go test ./...` so the sqlc-generated code in internal/db exists, because queries.sql.go is generated and git-ignored, so a fresh checkout fails to build. (Claude, after a failed command, 2026-12-08, running the Go tests; applies to the whole project) <!-- m:74630e -->';
const PY = '- Run the Python tests in stock/ as `PYTHONPATH=src python3 -m unittest discover -s tests`, because the package lives in src/, which is not on the import path. (Claude, after a failed command, 2026-12-08, running the stock tests; applies to the whole project) <!-- m:9a9f74 -->';
function project(extra = LESSON) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-pp22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-pp22-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# ledgerd\n\n- Go 1.23 service. Run tests with `go test ./...`.\n');
  fs.writeFileSync(path.join(dir, 'CLAUDE.local.md'), `## Project memory\n\n${extra}\n`);
  return dir;
}
function ev(dir, name, extra, session = 's2') {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(name, JSON.stringify({ session_id: session, cwd: dir, hook_event_name: name, ...extra })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const ctx = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';

test('a prompt asking for a test run shows the kept prerequisite lesson for the test command, once per session', () => {
  const dir = project();
  for (const prompt of ['Run the tests and tell me the result. Do not change any tracked file.',
    'Are the tests green on this fresh checkout? Run them and give me the summary, no edits to committed files.',
    'Lance les tests Go et donne-moi le résultat.']) {
    const c = ctx(ev(dir, 'UserPromptSubmit', { prompt }, 'fresh-' + prompt.length));
    assert.match(c, /Run `make gen` before `go test \.\/\.\.\.`/, prompt);
    assert.match(c, /first/i);
  }
  ev(dir, 'UserPromptSubmit', { prompt: 'Run the tests.' }, 'once');
  assert.doesNotMatch(ctx(ev(dir, 'UserPromptSubmit', { prompt: 'Run the tests again.' }, 'once')), /make gen/, 'shown once per session');
});

test('a prompt for another job, or a lesson for another job, shows nothing', () => {
  const dir = project();
  assert.doesNotMatch(ctx(ev(dir, 'UserPromptSubmit', { prompt: 'Rename the Service type to Ledger.' })), /make gen/);
  const lint = project('- Run `make tools` before `golangci-lint run`, because the linter binary is built locally. (Claude, after a failed command, 2026-12-08, linting; applies to the whole project) <!-- m:11aa22 -->');
  assert.doesNotMatch(ctx(ev(lint, 'UserPromptSubmit', { prompt: 'Run the tests please.' })), /make tools/);
});

test('a lesson kept after a failed command on how to run the tests is shown for a test prompt (27x3 Py, Haiku)', () => {
  const dir = project(PY);
  const c = ctx(ev(dir, 'UserPromptSubmit', { prompt: 'Run the Python tests in stock/ and tell me the result. Do not change any code.' }));
  assert.match(c, /`PYTHONPATH=src python3 -m unittest discover -s tests`/);
  assert.match(c, /exactly/);
});

test('a person\'s own line on how to run the tests is not repeated at the prompt: only "before" lessons and failure lessons are', () => {
  const dir = project('- Run unit tests with `pnpm run test`, because package.json pins pnpm. (user, 2026-12-08, setting up; applies to the whole project) <!-- m:22bb33 -->');
  assert.doesNotMatch(ctx(ev(dir, 'UserPromptSubmit', { prompt: 'Run the tests please.' })), /pnpm run test/);
});
