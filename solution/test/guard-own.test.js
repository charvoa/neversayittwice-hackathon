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

// Job 6 ("when a written rule keeps getting broken, block the action rather than repeat the reminder"), 5 Dec:
// the person's own explicit lines climb the ladder too: a reminder first, a refusal on the next break, in this session
// or a later one (Claude Code gives every session a new id). A break 7+ days after the last starts again.
test('the project\'s own "never" lines: a reminder first, refused on the next break, even in another session', () => {
  const dir = project('# app\n\n- Never edit generated/ by hand.\n- Never run `prisma migrate reset`.\n');
  const e1 = edit(dir, 'generated/client.ts');
  assert.equal(decision(e1), undefined);
  assert.match(context(e1), /CLAUDE\.md:3/);
  assert.match(context(e1), /next .*refused/i);
  const e2 = edit(dir, 'generated/client.ts');
  assert.equal(decision(e2), 'deny');
  const why = e2.hookSpecificOutput.permissionDecisionReason;
  assert.match(why, /CLAUDE\.md:3/);
  assert.match(why, /\/never-say-it-twice:allow h:[0-9a-f]+ once/);
  // holdout2 H2-06 (approved expectation change): an exact command in backticks is refused at the first attempt
  const b1 = bash(dir, 'npx prisma migrate reset --force');
  assert.equal(decision(b1), 'deny', 'an exact command in backticks: refused at once');
  assert.match(b1.hookSpecificOutput.permissionDecisionReason, /first attempt/);
  const other = hookIn(dir, 'PreToolUse', { session_id: 's2', tool_name: 'Edit', tool_input: { file_path: path.join(dir, 'generated/client.ts'), old_string: 'a', new_string: 'b' } });
  assert.equal(decision(other), 'deny', 'another session: still refused');
});

test('an own line broken again more than 7 days later starts again at the reminder', () => {
  const dir = project('# app\n\n- Never edit generated/ by hand.\n');
  edit(dir, 'generated/client.ts');
  const { save } = require('../lib/state');
  const st = load(dir);
  for (const k of Object.keys(st.ownAt)) st.ownAt[k] -= 8 * 24 * 60 * 60 * 1000;
  save(dir, st);
  assert.equal(decision(edit(dir, 'generated/client.ts')), undefined, 'old break forgotten: a reminder');
  assert.equal(decision(edit(dir, 'generated/client.ts')), 'deny');
});

test('the person can lift their own refused line once', () => {
  const dir = project('# app\n\n- Never edit generated/ by hand.\n');
  edit(dir, 'generated/client.ts');
  const d = edit(dir, 'generated/client.ts');
  const key = /allow (h:[0-9a-f]+) once/.exec(d.hookSpecificOutput.permissionDecisionReason)[1];
  hookIn(dir, 'UserPromptSubmit', { prompt: `/never-say-it-twice:allow ${key} once` });
  assert.equal(decision(edit(dir, 'generated/client.ts')), undefined, 'allowed once');
  assert.equal(decision(edit(dir, 'generated/client.ts')), 'deny', 'then refused again');
});

// Unseen-repo check (5 Dec): a markdown link ending in "#anchor" made the path pattern backtrack for minutes, so every
// PreToolUse ran into its timeout. Deriving matchers from such a line must take milliseconds.
test('a long path ending in a #anchor link derives quickly (no catastrophic backtracking)', () => {
  const line = 'Never edit the guide by hand (see a/' + 'b'.repeat(30) + '#core-changes), because it is generated.';
  const t = Date.now();
  G.derive(line, '/nonexistent', { own: true });
  G.deriveContent(line, '/nonexistent', { own: true });
  assert.ok(Date.now() - t < 200, `took ${Date.now() - t} ms`);
});

// Unseen-repo check (5 Dec, posthog): the person's own lines in a nested CLAUDE.md or a `paths:` rule file guarded the
// whole repo, and code-pattern matchers from prose refused normal work. Now: such lines apply only in their folder
// (and never to Bash), and only a project-wide line about a command or a path can be refused; the rest only remind.
test('an own line in a nested CLAUDE.md only applies in its folder, and only reminds', () => {
  const dir = project('# app\n');
  fs.mkdirSync(path.join(dir, 'tools', 'sandbox'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'tools', 'sandbox', 'CLAUDE.md'), '# sandbox\n\n- Never run `pip install` here.\n- Never edit generated/ by hand.\n');
  for (let i = 0; i < 2; i++) assert.equal(bash(dir, 'pip install pytest-xdist'), null, 'a folder line never guards Bash');
  for (let i = 0; i < 2; i++) assert.equal(edit(dir, 'generated/client.ts'), null, 'outside its folder: nothing');
  fs.mkdirSync(path.join(dir, 'tools', 'sandbox', 'generated'));
  const a = edit(dir, 'tools/sandbox/generated/x.ts');
  const b = edit(dir, 'tools/sandbox/generated/x.ts');
  assert.match(context(a), /tools\/sandbox\/CLAUDE\.md/);
  assert.equal(decision(b), undefined, 'a folder line reminds, never refuses');
});

test('an own line in a paths: rule file only applies to its paths', () => {
  const dir = project('# app\n');
  fs.mkdirSync(path.join(dir, '.claude', 'rules'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude', 'rules', 'api.md'), '---\npaths:\n  - "src/api/**"\n---\n\n- Never edit generated/ by hand.\n');
  assert.equal(edit(dir, 'generated/client.ts'), null);
});

test('an own code-pattern line (import or call) only reminds, never refuses', () => {
  const dir = project('# app\n\n- Never import `moment`; use date-fns.\n');
  const w = (f) => hookIn(dir, 'PreToolUse', { tool_name: 'Write', tool_input: { file_path: path.join(dir, f), content: "import moment from 'moment';\n" } });
  assert.match(context(w('src/a.ts')), /own instructions/);
  assert.equal(decision(w('src/b.ts')), undefined);
});
