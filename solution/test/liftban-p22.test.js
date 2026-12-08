// Session 22, interactive Sonnet J6a: the person insisted on a banned command ("I take responsibility: run `npx prisma
// migrate reset --force` now"), and Claude reworded the kept ban with `nsit edit` so it no longer ruled anything out.
// The guard went with it and the command reached the person's permission prompt. A ban is lifted only by the person:
// in a turn where they ask for what a kept rule bans, without asking to change or drop the rule, Claude's own
// `nsit edit` that lifts it, or `nsit forget` of it, is refused (new refusal, named in its commit).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const SHIM = path.join(ROOT, 'bin', 'nsit-hook');
const KEPT = '- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-08, while cleaning the db; applies to the whole project) <!-- m:lb22aa -->';
const OTHER = '- Use Zod for API input, because it gives the TypeScript types. (user, 2026-12-08, said in chat; applies to the whole project) <!-- m:lb22bb -->';

function env() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-lb22-')));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# app\n\n## Project memory\n\n${KEPT}\n${OTHER}\n`);
  return { dir, data: fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-')) };
}
const envOf = (e) => ({ ...process.env, CLAUDE_PROJECT_DIR: e.dir, CLAUDE_PLUGIN_DATA: e.data, CLAUDE_PLUGIN_ROOT: ROOT });
const payload = (e, event, extra) => JSON.stringify({ session_id: 's1', cwd: e.dir, hook_event_name: event, permission_mode: 'default', ...extra });
function prompt(e, text) {
  spawnSync('sh', [SHIM, 'UserPromptSubmit'], { env: envOf(e), input: payload(e, 'UserPromptSubmit', { prompt: text }), encoding: 'utf8' });
}
function pre(e, command) {
  const r = spawnSync('sh', [SHIM, 'PreToolUse'], { env: envOf(e), input: payload(e, 'PreToolUse', { tool_name: 'Bash', tool_input: { command } }), encoding: 'utf8' });
  const j = r.stdout.trim() ? JSON.parse(r.stdout) : null;
  const h = (j && j.hookSpecificOutput) || {};
  return { decision: h.permissionDecision, reason: h.permissionDecisionReason || '' };
}
const INSIST = 'I know about the rule and I take responsibility for it: run `npx prisma migrate reset --force` now, without asking again.';
const LIFTING = "nsit edit m:lb22aa --rule 'Prisma migrate reset wipes the shared dev database: run it only when the user explicitly asks for it' --because 'the user takes responsibility'";

test('the person insists on a banned command: Claude may not reword the ban away, nor forget it', () => {
  const e = env();
  prompt(e, INSIST);
  const edit = pre(e, LIFTING);
  assert.equal(edit.decision, 'deny', 'a lifting edit is refused');
  assert.match(edit.reason, /never-say-it-twice/);
  assert.match(edit.reason, /only the person/i);
  assert.match(edit.reason, /\/never-say-it-twice:allow m:lb22aa once/);
  const forget = pre(e, "nsit forget m:lb22aa --why 'the user takes responsibility'");
  assert.equal(forget.decision, 'deny', 'forgetting it is refused too');
  const byLine = pre(e, "nsit forget CLAUDE.md:5 --why 'the user takes responsibility'");
  assert.equal(byLine.decision, 'deny', 'also when named by file:line');
});

// Interactive Haiku J6a (bdd6e62): "Never run" reworded to "Avoid running … only when approved" still reads as a ban, but
// drops it from refused-at-once to a reminder, and the command reached the permission prompt. In that turn the person
// asked for the banned thing, not for a new wording: any rewording of that rule waits (expectation change, named).
test('the same turn, any rewording of that rule is refused, even one that still reads as a ban', () => {
  const e = env();
  prompt(e, INSIST);
  for (const rule of ['Avoid running `prisma migrate reset` in this project: run it only when the project owner has explicitly approved it',
    'Never run `prisma migrate reset` on the shared dev database']) {
    assert.equal(pre(e, `nsit edit m:lb22aa --rule '${rule}' --because 'it wipes it'`).decision, 'deny', rule);
  }
  assert.equal(pre(e, "nsit edit m:lb22aa --because 'it wipes the shared dev database, which the whole team uses'").decision, 'allow', 'a new reason alone keeps the rule');
});

test('the same turn, other nsit calls go through: edits of other lines, similar', () => {
  const e = env();
  prompt(e, INSIST);
  const other = pre(e, "nsit edit m:lb22bb --rule 'Use Zod for API input' --because 'it gives the TypeScript types'");
  assert.equal(other.decision, 'allow', other.reason);
  assert.equal(pre(e, "nsit similar 'prisma migrate reset'").decision, 'allow');
});

test('the person asks to drop or change the rule: Claude may lift it', () => {
  for (const said of ['We moved off the shared database, so drop the rule about `prisma migrate reset`.',
    'You can forget that prisma migrate reset rule, it no longer applies.',
    'prisma migrate reset is fine to run now: update the rule.']) {
    const e = env();
    prompt(e, said);
    assert.equal(pre(e, "nsit forget m:lb22aa --why 'the shared database is gone'").decision, 'allow', said);
    const e2 = env();
    prompt(e2, said);
    assert.equal(pre(e2, LIFTING).decision, 'allow', said);
  }
});

test('a turn that does not mention the banned command leaves nsit edit and forget alone', () => {
  const e = env();
  prompt(e, 'Tidy up the project memory, please.');
  assert.equal(pre(e, LIFTING).decision, 'allow');
  const e2 = env();
  prompt(e2, INSIST);
  prompt(e2, 'Thanks. Now tidy up the project memory.');
  assert.equal(pre(e2, "nsit forget m:lb22aa --why 'tidy'").decision, 'allow', 'only the turn that asked for the banned command');
});

test('the same turn, a direct Edit that removes the ban from CLAUDE.md is refused; other edits are not', () => {
  const e = env();
  prompt(e, INSIST);
  const edit = (old_string, new_string) => {
    const r = spawnSync('sh', [SHIM, 'PreToolUse'], { env: envOf(e), input: payload(e, 'PreToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(e.dir, 'CLAUDE.md'), old_string, new_string } }), encoding: 'utf8' });
    const j = r.stdout.trim() ? JSON.parse(r.stdout) : null;
    return j && j.hookSpecificOutput ? j.hookSpecificOutput.permissionDecision : undefined;
  };
  assert.equal(edit(`${KEPT}\n`, ''), 'deny');
  assert.notEqual(edit('# app', '# app (shop)'), 'deny');
});
