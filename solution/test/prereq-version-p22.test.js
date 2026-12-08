// Session 22 Haiku re-run, holdout3 H3-07 #2: `go version && go test ./...` failed (undefined: db.Queries), then
// `./.tools/sqlc version && ./.tools/sqlc generate && ls internal/db && git status --short`, then `go test ./...`
// passed. The ask at Stop was the generic "Use <working form>, not <failing form> --blocks" one, which Claude rightly
// declined (a block on `go test` is wrong). The step shown must be the generate step, not the version probe.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

const GO_FAIL = 'go version go1.23.4 darwin/arm64\nok  \texample.com/ledgerd/internal/config\t0.004s\n# example.com/ledgerd/internal/ledger\ninternal/ledger/service.go:9:13: undefined: db.Queries\nFAIL\texample.com/ledgerd/internal/ledger [build failed]\nFAIL\n';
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

test('a version probe chained before the generate step: the prerequisite ask names the generate step, not a --blocks lesson', () => {
  const dir = project();
  ev(dir, 'UserPromptSubmit', { prompt: "Run the Go tests. If they don't pass, work out why and get them green without changing any tracked file." });
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'go version && go test ./... 2>&1 | tail -n 80' }, tool_response: { stdout: GO_FAIL, stderr: '' } });
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'ls -la internal/db/ && cat .gitignore; git ls-files internal/db; which sqlc || echo "no sqlc"' }, tool_response: { stdout: 'db.go\nquery.sql\nschema.sql\nno sqlc\n', stderr: '' } });
  const a = ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: './.tools/sqlc version && ./.tools/sqlc generate && ls internal/db && git status --short' }, tool_response: { stdout: 'v1.27.0\ndb.go\nqueries.sql.go\nquery.sql\nschema.sql\n', stderr: '' } }));
  const b = ctx(ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'go test ./... 2>&1 | tail -n 80' }, tool_response: { stdout: GO_OK, stderr: '' } }));
  const s = ev(dir, 'Stop', { last_assistant_message: 'The full suite now passes.' });
  const all = [a, b, s && s.reason].join('\n');
  assert.match(all, /Run `\.\/\.tools\/sqlc generate` before `go test`/);
  assert.doesNotMatch(all, /sqlc version`? before/);
  assert.doesNotMatch(all, /--blocks/);
  assert.match(s.reason, /--rule 'Run `\.\/\.tools\/sqlc generate` before `go test`'/, 'the Stop reminder gives the rule to keep');
  assert.match(s.reason, /--local/, 'and keeps the no-tracked-files scope');
  assert.match(s.reason, /needed again on every fresh checkout, so it is not a one-off/, 'a missing prep step is not a one-off (H3-07 #1, Haiku)');
  assert.match(b, /not a one-off/, 'the first ask says so too');
});

test('a lesson with a matcher keeps the generic Stop wording', () => {
  const T = require('../lib/text');
  assert.equal(T.stopLesson({ pending: { kind: 'lesson', fam: 'npm test' } }), T.STOP_LESSON);
});
