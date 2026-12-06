// Session 16, audit F-3: a read-only data folder must not make Stop block every turn.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');
const state = require('../lib/state');

test('F-3: with state that cannot be written, Stop blocks at most once, then never again', { skip: process.getuid && process.getuid() === 0 }, () => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-ro16-')));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# app\n');
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  state.save(dir, { pending: { kind: 'decision', at: Date.now() } });
  const f = state.fileFor(dir);
  fs.chmodSync(f, 0o444); fs.chmodSync(path.dirname(f), 0o555);
  try {
    process.env.CLAUDE_PROJECT_DIR = dir;
    const stop = () => run('Stop', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'Stop', last_assistant_message: 'Done.' }));
    const outs = [stop(), stop(), stop()];
    const blocks = outs.filter((o) => o && o.decision === 'block').length;
    assert.ok(blocks <= 1, `blocked ${blocks} times`);
    assert.ok(!(outs[2] && outs[2].decision === 'block'));
  } finally {
    delete process.env.CLAUDE_PROJECT_DIR;
    fs.chmodSync(path.dirname(f), 0o755); fs.chmodSync(f, 0o644);
  }
});
