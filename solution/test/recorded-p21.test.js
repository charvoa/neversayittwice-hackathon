// Session 21 (27x1 Haiku Py-1; strict 20261207T110150 Py-1 and J4a-1): a lesson was asked for, then Claude ran the
// plugin's own stale-line fix (`nsit edit CLAUDE.md:3 … --role 'Claude, from the git history'`). Any nsit call marked
// the pending ask as kept, so the Stop safety net never asked again and no lesson was kept. Now a call counts as keeping
// the pending ask only when it is not the plugin's own fix (from the git history / from a build step); a lesson needs
// the lesson role or the failing command named.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const post = require('../lib/events/postToolUse');
const stop = require('../lib/events/stop');
const state = require('../lib/state');
const T = require('../lib/text');

function dir() {
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-rec-'));
  fs.writeFileSync(path.join(d, 'CLAUDE.md'), '# shop\n');
  return d;
}
const bash = (d, command) => post({ tool_name: 'Bash', tool_input: { command }, tool_response: { stdout: '', stderr: '' }, session_id: 's1' }, { dir: d });
const setPending = (d, p) => { const st = state.load(d); st.pending = { at: Date.now(), ...p }; state.save(d, st); };
const STALE = "nsit edit CLAUDE.md:3 --rule 'Run unit tests with `pnpm run test`' --because 'the script was renamed' --situation 'fixed after a rename' --role 'Claude, from the git history' --why 'stale'";

test('the plugin\'s own stale fix does not count as keeping a pending lesson: Stop still asks', () => {
  const d = dir();
  setPending(d, { kind: 'lesson', fam: 'python3 -m unittest', noGuard: true });
  bash(d, STALE);
  const r = stop({ session_id: 's1', last_assistant_message: 'Tests pass.' }, { dir: d });
  assert.equal(r && r.decision, 'block');
  assert.equal(r.reason, T.stopLesson(state.load(d)));
});

test('nor a pending decision', () => {
  const d = dir();
  setPending(d, { kind: 'decision' });
  bash(d, STALE);
  const r = stop({ session_id: 's1', last_assistant_message: 'Done.' }, { dir: d });
  assert.equal(r && r.decision, 'block');
});

test('the lesson itself does count, by its role or by naming the failing command', () => {
  for (const cmd of [
    "nsit remember --rule 'Run the tests as `PYTHONPATH=src python3 -m unittest`' --because 'src layout' --situation 's' --role 'Claude, after a failed command'",
    "nsit edit m:abc123 --rule 'Run python3 -m unittest with PYTHONPATH=src' --because 'src layout' --situation 's' --why 'w'",
  ]) {
    const d = dir();
    setPending(d, { kind: 'lesson', fam: 'python3 -m unittest', noGuard: true });
    bash(d, cmd);
    assert.equal(stop({ session_id: 's1', last_assistant_message: 'Done.' }, { dir: d }), null, cmd);
  }
});

test('a decision kept by the user\'s own line counts', () => {
  const d = dir();
  setPending(d, { kind: 'decision' });
  bash(d, "nsit remember --rule 'Use Zod' --because 'typed' --situation 's' --role user");
  assert.equal(stop({ session_id: 's1', last_assistant_message: 'Done.' }, { dir: d }), null);
});
