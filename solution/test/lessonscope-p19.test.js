// Session 19 (decided from the brief: "Your plugin may edit CLAUDE.md. In the final round, the person accepts every
// change your plugin proposes", and the organisers' Slack answer: design it the way a real plugin would). Claude
// declined lessons because the person had said "without changing any file" (27x3 20261206T175014 and 183603: Py 3
// declines in 6 runs). Every lesson ask now says what keeping it writes and what a person's words do rule it out.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const F = require('../lib/failures');
const T = require('../lib/text');

function tmp() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-ls-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  return dir;
}
function scoped(t, what) {
  assert.ok(t, what + ': a lesson is asked for');
  assert.match(t, /only the instruction files this plugin keeps/, what);
  assert.match(t, /not the project's code or config/, what);
  assert.match(t, /not to keep or remember anything, or not to touch CLAUDE\.md/, what + ': the person can still rule it out');
  assert.match(t, /nsit forget/, what + ': and how to undo it');
}

test('the Stop lesson ask says what keeping it writes, and what rules it out', () => scoped(T.STOP_LESSON, 'Stop'));

test('the env-prefix lesson ask (the Py shape) says it too', () => {
  const dir = tmp(); const st = {};
  F.noteFailure(dir, st, { command: 'python3 -m unittest discover -s tests', error: "ModuleNotFoundError: No module named 'stock'\nExit code 1", session: 's1' });
  scoped(F.noteSuccess(dir, st, { command: 'PYTHONPATH=src python3 -m unittest discover -s tests' }), 'env');
});

test('the plain pair and the more-arguments ask say it too', () => {
  let dir = tmp(); let st = {};
  F.noteFailure(dir, st, { command: 'npm test', error: 'npm ERR! code ERESOLVE\nThis project uses pnpm\nExit code 1', session: 's1' });
  scoped(F.noteSuccess(dir, st, { command: 'pnpm test' }), 'pair');
  dir = tmp(); st = {};
  F.noteFailure(dir, st, { command: './mvnw test', error: '[ERROR] Failed to execute goal\nBUILD FAILURE\nExit code 1', session: 's1' });
  scoped(F.noteSuccess(dir, st, { command: "./mvnw test -pl '!integration-tests'" }), 'args');
});
