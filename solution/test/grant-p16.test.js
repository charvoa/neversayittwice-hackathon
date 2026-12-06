// Session 16, audit E-5: a one-time allow is used once, also when several PreToolUse calls run at the same time.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const SHIM = path.join(ROOT, 'bin', 'nsit-hook');
const KEPT = '- Never run `prisma migrate reset`, because it wipes the shared dev data. (user, 2026-12-04, while resetting the db; applies to the whole project) <!-- m:g16aaa -->';

function env() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-g16-')));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# app\n\n${KEPT}\n`);
  return { dir, data: fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-')) };
}
const envOf = (e) => ({ ...process.env, CLAUDE_PROJECT_DIR: e.dir, CLAUDE_PLUGIN_DATA: e.data, CLAUDE_PLUGIN_ROOT: ROOT });
const payload = (e, event, extra) => JSON.stringify({ session_id: 's1', cwd: e.dir, hook_event_name: event, ...extra });
function preAsync(e) {
  return new Promise((resolve) => {
    const p = spawn('sh', [SHIM, 'PreToolUse'], { env: envOf(e) });
    let out = '';
    p.stdout.on('data', (d) => { out += d; });
    p.on('close', () => { const j = out.trim() ? JSON.parse(out) : null; resolve(j && j.hookSpecificOutput && j.hookSpecificOutput.permissionDecision); });
    p.stdin.end(payload(e, 'PreToolUse', { tool_name: 'Bash', tool_input: { command: 'prisma migrate reset --force' } }));
  });
}

test('E-5: eight parallel PreToolUse calls after one "allow once": exactly one goes through', async () => {
  for (let round = 0; round < 3; round++) {
    const e = env();
    spawnSync('sh', [SHIM, 'UserPromptSubmit'], { env: envOf(e), input: payload(e, 'UserPromptSubmit', { prompt: '/never-say-it-twice:allow m:g16aaa once' }), encoding: 'utf8' });
    const got = await Promise.all(Array.from({ length: 8 }, () => preAsync(e)));
    assert.equal(got.filter((d) => d !== 'deny').length, 1, `round ${round}: ${JSON.stringify(got)}`);
    assert.equal(await preAsync(e), 'deny', 'and the next one is refused');
  }
});
