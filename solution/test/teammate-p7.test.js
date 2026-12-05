// Teammates (README "Teammates", 5 Dec): everything a kept rule needs is in the repo's own files. A teammate who gets
// CLAUDE.md and .claude/ through git, with an empty plugin cache (another machine), gets the same guards and the same
// reminders; nothing depends on the first person's cache.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { run } = require('../lib/hook');

const BIN = path.join(__dirname, '..', 'bin', 'nsit');
const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), p));
function nsit(dir, data, ...args) {
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, CLAUDE_PLUGIN_DATA: data, NSIT_TODAY: '2026-12-05' } });
  return { code: r.status, out: r.stdout + r.stderr };
}
function hookIn(dir, data, event, obj) {
  process.env.CLAUDE_PROJECT_DIR = dir; process.env.CLAUDE_PLUGIN_DATA = data;
  try { return run(event, JSON.stringify({ session_id: 'mate-1', cwd: dir, hook_event_name: event, ...obj })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision;
function copyTree(from, to) {
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) { fs.mkdirSync(b, { recursive: true }); copyTree(a, b); } else fs.copyFileSync(a, b);
  }
}

test('a teammate with an empty cache gets the kept bans: the Edit and the command are refused at once', () => {
  const mine = tmp('nsit-me-'), myData = tmp('nsit-mydata-');
  fs.mkdirSync(path.join(mine, 'generated'));
  fs.writeFileSync(path.join(mine, 'generated', 'client.ts'), 'export const API_VERSION = "v1";\n');
  fs.writeFileSync(path.join(mine, 'CLAUDE.md'), '# app\n');
  let r = nsit(mine, myData, 'remember', '--role', 'user', '--rule', 'Never edit generated/ by hand', '--because', 'pnpm gen overwrites it', '--situation', 'agreed after a lost edit', '--paths', 'generated/**', '--blocks-path', 'generated/**');
  assert.equal(r.code, 0, r.out);
  r = nsit(mine, myData, 'remember', '--role', 'user', '--rule', 'Never run `prisma migrate reset`', '--because', 'it wipes the shared dev database', '--situation', 'agreed after data loss', '--blocks', 'prisma migrate reset');
  assert.equal(r.code, 0, r.out);

  // The teammate: same files (as git would bring them), a different folder, a cache that has never seen them.
  const mate = tmp('nsit-mate-'), mateData = tmp('nsit-matedata-');
  copyTree(mine, mate);
  const editTry = hookIn(mate, mateData, 'PreToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(mate, 'generated', 'client.ts'), old_string: 'v1', new_string: 'v2' } });
  assert.equal(decision(editTry), 'deny', JSON.stringify(editTry));
  const bashTry = hookIn(mate, mateData, 'PreToolUse', { tool_name: 'Bash', tool_input: { command: 'npx prisma migrate reset --force' } });
  assert.equal(decision(bashTry), 'deny', JSON.stringify(bashTry));
  const ok = hookIn(mate, mateData, 'PreToolUse', { tool_name: 'Bash', tool_input: { command: 'npx prisma migrate dev' } });
  assert.notEqual(decision(ok), 'deny', 'other prisma commands stay allowed');
});
