// P0 (review of 4 Dec): the project's own CLAUDE.md lines (unmarked, written by the person) only ever give reminders,
// and only when the line names its object plainly, with no qualifier ("in CI", "to main", "with --watch", "until …").
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const G = require('../lib/guard');
const { run } = require('../lib/hook');
const { load } = require('../lib/state');

function project(md) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-own-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  for (const d of ['src', 'generated']) fs.mkdirSync(path.join(dir, d));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}
function hookIn(dir, event, obj) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(event, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: event, ...obj })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision;
const context = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';
const bash = (dir, command) => hookIn(dir, 'PreToolUse', { tool_name: 'Bash', tool_input: { command } });
const edit = (dir, file) => hookIn(dir, 'PreToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, file), old_string: 'a', new_string: 'b' } });

test('a pronoun in another clause does not make a folder rule: "Not all files in src/ are TypeScript yet; edit them carefully."', () => {
  const dir = project('# app\n\n- Not all files in src/ are TypeScript yet; edit them carefully.\n');
  for (const f of ['src/a.ts', 'src/b.ts', 'src/c.ts']) assert.equal(edit(dir, f), null, f);
});

test('qualified wording gives no guard: in CI, to main, with a flag, until …', () => {
  const own = [
    'Never run `pnpm test` with --watch in CI.',
    'Never `git push` to main; open a merge request.',
    'Do not run `pnpm deploy` on Fridays.',
    'Leave `src/legacy/` untouched until the redesign merges.',
    'Never run `docker compose down -v` in production.',
  ];
  for (const t of own) {
    const d = G.derive(t, '/nonexistent', { own: true });
    assert.deepEqual(d, { bash: [], paths: [] }, t);
  }
  const dir = project('# app\n\n' + own.map((t) => '- ' + t).join('\n') + '\n');
  for (const c of ['pnpm test', 'git push origin feature/x', 'pnpm deploy', 'docker compose down -v']) assert.equal(bash(dir, c), null, c);
  assert.equal(edit(dir, 'src/legacy/x.ts'), null);
});

test('a plain, explicit ban in the project\'s own words still gets a matcher', () => {
  assert.deepEqual(G.derive('Never run `prisma migrate reset`.', '/nonexistent', { own: true }).bash, [['prisma', 'migrate', 'reset']]);
  assert.deepEqual(G.derive('Never edit generated/ by hand.', '/nonexistent', { own: true }).paths, ['generated/**']);
  assert.deepEqual(G.derive('Never edit generated/ by hand; run `pnpm gen` after changing the schema.', '/nonexistent', { own: true }).paths, ['generated/**'], 'a qualifier in the advice after it does not count');
  assert.deepEqual(G.derive('Never run `prisma migrate reset`, because it wipes the data when others use it.', '/nonexistent', { own: true }).bash, [['prisma', 'migrate', 'reset']]);
});

test('the project\'s own "never" lines are reminders every time, never a deny, and keep no break count', () => {
  const dir = project('# app\n\n- Never edit generated/ by hand.\n- Never run `prisma migrate reset`.\n');
  for (let i = 0; i < 3; i++) {
    const e = edit(dir, 'generated/client.ts');
    assert.equal(decision(e), undefined, `edit ${i}`);
    assert.match(context(e), /CLAUDE\.md:3/);
    assert.doesNotMatch(context(e), /refused/i);
    const b = bash(dir, 'npx prisma migrate reset --force');
    assert.equal(decision(b), undefined, `bash ${i}`);
    assert.doesNotMatch(context(b), /refused/i);
  }
  const st = load(dir);
  assert.deepEqual(Object.keys(st.breaks || {}).filter((k) => k.startsWith('h:')), []);
});
