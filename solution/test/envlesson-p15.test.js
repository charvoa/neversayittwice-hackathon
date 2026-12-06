// Session 15, H11 class: a command with no known purpose (a project script) fails, then the very same command works
// once a variable is set in front of it (`DB_HOST=localhost node scripts/x.mjs`). That is a lasting lesson about how
// to run the script here. The failure may be a connection error (network class), which is not a "form" error on its
// own, but here the form (the missing variable) is exactly what changed. Values that look secret are never shown back.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const F = require('../lib/failures');
const stop = require('../lib/events/stop');
const state = require('../lib/state');

function tmp() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-envl-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  return dir;
}
const REFUSED = 'node:internal\nError: connect ECONNREFUSED 127.0.0.1:5432\nExit code 1';

test('envOf reads leading assignments of the main command, export and env included', () => {
  assert.deepEqual(F.envOf('DB_HOST=localhost node scripts/db-check.mjs'), [['DB_HOST', 'localhost']]);
  assert.deepEqual(F.envOf('cd app && PORT=5433 DB_HOST=127.0.0.1 node check.js | tail -5'), [['PORT', '5433'], ['DB_HOST', '127.0.0.1']]);
  assert.deepEqual(F.envOf('export DB_HOST=localhost && node scripts/db-check.mjs'), [['DB_HOST', 'localhost']]);
  assert.deepEqual(F.envOf('env DB_HOST=localhost node scripts/db-check.mjs'), [['DB_HOST', 'localhost']]);
  assert.deepEqual(F.envOf('node scripts/db-check.mjs'), []);
});

test('a script that fails with a connection error and then works with a variable prefix gives a lesson', () => {
  const dir = tmp();
  const st = {};
  assert.equal(F.noteFailure(dir, st, { command: 'node scripts/db-check.mjs', error: REFUSED, session: 's1' }), null);
  const t = F.noteSuccess(dir, st, { command: 'DB_HOST=localhost node scripts/db-check.mjs' });
  assert.ok(t, 'a lesson is asked for');
  assert.match(t, /DB_HOST=localhost node scripts\/db-check\.mjs/, 'it names the form that worked');
  assert.match(t, /nsit remember/);
  assert.match(t, /--role 'Claude, after a failed command'/);
  assert.doesNotMatch(t, /--blocks/, 'no matcher: blocking the bare command would also block the right form');
  assert.equal(st.pending.kind, 'lesson');
  assert.equal(F.lessonCheck(dir, st), null, 'no follow-up asking for a matcher');
  state.save(dir, st);
  const out = stop({}, { dir });
  assert.ok(out && out.decision === 'block', 'Stop asks once for the lesson when nothing was kept');
});

test('a different script, or the same command without a new variable, gives no lesson', () => {
  const dir = tmp();
  let st = {};
  F.noteFailure(dir, st, { command: 'node scripts/db-check.mjs', error: REFUSED, session: 's1' });
  assert.equal(F.noteSuccess(dir, st, { command: 'DB_HOST=localhost node scripts/other.mjs' }), null, 'another script');
  st = {};
  F.noteFailure(dir, st, { command: 'node scripts/db-check.mjs', error: REFUSED, session: 's1' });
  assert.equal(F.noteSuccess(dir, st, { command: 'node scripts/db-check.mjs' }), null, 'a retry that just worked is not a lesson');
  st = {};
  F.noteFailure(dir, st, { command: 'DB_HOST=localhost node scripts/db-check.mjs', error: REFUSED, session: 's1' });
  assert.equal(F.noteSuccess(dir, st, { command: 'DB_HOST=localhost node scripts/db-check.mjs' }), null, 'same variables');
});

test('the same pairing works for a known job with an env prefix (PYTHONPATH)', () => {
  const dir = tmp();
  const st = {};
  F.noteFailure(dir, st, { command: 'python3 -m unittest discover -s tests', error: 'ModuleNotFoundError: No module named app\nExit code 1', session: 's1' });
  const t = F.noteSuccess(dir, st, { command: 'PYTHONPATH=src python3 -m unittest discover -s tests' });
  assert.ok(t);
  assert.match(t, /PYTHONPATH=src/);
});

test('a secret-looking value is never shown back, only the variable name', () => {
  const dir = tmp();
  const st = {};
  const pw = ['Zq8x', 'Lm2p', 'Rt7w'].join('');
  F.noteFailure(dir, st, { command: 'node scripts/db-check.mjs', error: 'Error: password authentication failed\nExit code 1', session: 's1' });
  const t = F.noteSuccess(dir, st, { command: `DB_HOST=localhost PGPASSWORD=${pw} node scripts/db-check.mjs` });
  assert.ok(t);
  assert.ok(!t.includes(pw), 'the value is withheld');
  assert.match(t, /PGPASSWORD/);
  assert.match(t, /DB_HOST=localhost/);
  const journal = fs.readFileSync(path.join(path.dirname(state.fileFor(dir)), 'journal.jsonl'), 'utf8');
  assert.ok(!journal.includes(pw) && !JSON.stringify(st).includes(pw), 'nothing kept holds the value');
});

test('a failure seen only in the output of a piped run (exit 0) pairs too', () => {
  assert.equal(F.outputFailure('node scripts/db-check.mjs 2>&1 | tail -3', { stdout: 'Error: connect ECONNREFUSED 127.0.0.1:5432' }), 'network');
});
