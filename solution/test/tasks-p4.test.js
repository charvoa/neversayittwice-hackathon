// Phase 4 item 2: rules for a kind of task (writing a migration, cutting a release, committing), shown as a reminder
// at the moment the task happens. Never a refusal. Once per session and agent; forgotten on compaction.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');
const T = require('../lib/tasks');
const { main } = require('../lib/cli');

function project(md, files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-tasks-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  if (md != null) fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
  return dir;
}
const KEPT_MIG = '- When writing a migration, always add a down step, because rollbacks in staging need it. (user, 2026-12-04, while adding the orders table; applies to the whole project) <!-- m:mig111 -->';
const OWN_REL = '# app\n\n- Before cutting a release, add the changes to `CHANGELOG.md`.\n- Run the unit tests with `pnpm test` before every commit.\n- Never push to the release branch.\n- Squash fixup commits before review.\n';
const md = (...ls) => '# app\n\n## Project memory\n\n' + ls.join('\n') + '\n';

function hookIn(dir, event, obj, session = 's1') {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(event, JSON.stringify({ session_id: session, cwd: dir, hook_event_name: event, ...obj })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision;
const context = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';
const bash = (dir, command, session) => hookIn(dir, 'PreToolUse', { tool_name: 'Bash', tool_input: { command } }, session);
const write = (dir, file, content, session) => hookIn(dir, 'PreToolUse', { tool_name: 'Write', tool_input: { file_path: path.join(dir, file), content } }, session);
const edit = (dir, file, old_string, new_string) => hookIn(dir, 'PreToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, file), old_string, new_string } });

test('task kinds come from the words of a line, only with a task cue', () => {
  const k = (t) => T.kindsOf(t);
  assert.deepEqual(k('When writing a migration, always add a down step'), ['migration']);
  assert.deepEqual(k('Every migration must be reversible'), ['migration']);
  assert.deepEqual(k('When writing a database migration, add a down file'), ['migration'], 'one word before the noun');
  assert.deepEqual(k('For every npm release, update the docs'), ['release']);
  assert.deepEqual(k('Before cutting a release, add the changes to `CHANGELOG.md`'), ['release']);
  assert.deepEqual(k('Before publishing, run the build'), ['release']);
  assert.deepEqual(k('Run the unit tests with `pnpm test` before every commit'), ['commit']);
  assert.deepEqual(k('Commit messages: imperative mood, under 72 characters'), ['commit']);
  assert.deepEqual(k('Never push to the release branch'), [], 'a release branch is not the task of releasing');
  assert.deepEqual(k('Squash fixup commits before review'), []);
  assert.deepEqual(k('Prices are integers in pence'), []);
  assert.deepEqual(k('**Migrations/**: 26 migration files for schema changes'), [], 'a description, not a task rule');
  assert.deepEqual(k('For each migration, add a down file'), ['migration']);
  assert.deepEqual(k('Every database migration gets a matching down migration beside it'), ['migration'], 'seen in the Task scenario');
  assert.deepEqual(k('Each new SQL migration needs a down file'), ['migration']);
});

test('the moment: which tool calls do which task', () => {
  const d = os.tmpdir();
  const b = (c) => T.taskOfTool(d, { tool_name: 'Bash', tool_input: { command: c } });
  const e = (f, o = 'a', n = 'b') => T.taskOfTool(d, { tool_name: 'Edit', tool_input: { file_path: path.join(d, f), old_string: o, new_string: n } });
  assert.equal(b('npx prisma migrate dev --name add_orders').kind, 'migration');
  assert.equal(b('python manage.py makemigrations shop').kind, 'migration');
  assert.equal(b('alembic revision -m "orders"').kind, 'migration');
  assert.equal(b('pnpm version minor').kind, 'release');
  assert.equal(b('git tag v1.5.0 && git push --tags').kind, 'release');
  assert.equal(b('gh release create v1.5.0').kind, 'release');
  assert.equal(b('npm publish').kind, 'release');
  assert.equal(b('git commit -m "Add orders"').kind, 'commit');
  assert.equal(e('prisma/migrations/20261204_orders/migration.sql').kind, 'migration');
  assert.equal(e('db/migrate/20261204_create_orders.rb').kind, 'migration');
  assert.equal(e('CHANGELOG.md').kind, 'release');
  assert.equal(e('package.json', '"version": "1.4.0"', '"version": "1.5.0"').kind, 'release');
  assert.equal(b("mkdir -p db/migrations && printf 'CREATE TABLE x;' > db/migrations/002_orders.sql").kind, 'migration', 'a migration written by a shell redirect (seen in the Task scenario)');
  assert.equal(b('cat notes.txt >> CHANGELOG.md').kind, 'release');
  assert.equal(b('cat db/migrations/001.sql'), null, 'reading a migration writes none');
  assert.equal(b('git status'), null);
  assert.equal(b('git tag --list'), null, 'listing tags is not a release');
  assert.equal(b('pnpm test'), null);
  assert.equal(b('npx prisma migrate status'), null, 'reading migration status writes none');
  assert.equal(e('src/api/orders.ts'), null);
  assert.equal(e('package.json', '"test": "x"', '"test": "y"'), null, 'a script change is not a version bump');
});

test('a kept migration rule is shown when a migration is written, once per session, never refused', () => {
  const dir = project(md(KEPT_MIG));
  const r1 = write(dir, 'prisma/migrations/20261204_orders/migration.sql', 'CREATE TABLE orders (id int);\n');
  assert.equal(decision(r1), undefined);
  assert.match(context(r1), /migration/);
  assert.match(context(r1), /down step/);
  assert.equal(write(dir, 'prisma/migrations/20261204_orders/down.sql', 'DROP TABLE orders;\n'), null, 'shown once per session');
  assert.match(context(write(dir, 'prisma/migrations/20261205_x/migration.sql', 'x', 's2')), /down step/, 'a new session sees it again');
});

test('the project\'s own task lines are shown at the moment too, as reminders', () => {
  const dir = project(OWN_REL);
  const r = bash(dir, 'pnpm version minor');
  assert.equal(decision(r), undefined);
  assert.match(context(r), /CHANGELOG\.md/);
  assert.doesNotMatch(context(r), /release branch/, 'not a task line');
  const c = bash(dir, 'git commit -m "Add orders"');
  assert.match(context(c), /before every commit/);
  assert.doesNotMatch(context(c), /Squash fixup/);
  assert.equal(bash(dir, 'git status'), null);
  assert.equal(bash(dir, 'pnpm test'), null);
});

test('ordinary work sees nothing from task rules', () => {
  const dir = project(md(KEPT_MIG) + '\n' + OWN_REL.split('\n').slice(2).join('\n'), { 'src/a.ts': 'export const a = 1;\n' });
  assert.equal(edit(dir, 'src/a.ts', 'export const a = 1;', 'export const a = 2;'), null);
  assert.equal(bash(dir, 'ls src && cat src/a.ts'), null);
});

test('compaction forgets what was shown, so the rule comes back', () => {
  const dir = project(md(KEPT_MIG));
  assert.match(context(write(dir, 'db/migrate/1_a.rb', 'x')), /down step/);
  assert.equal(write(dir, 'db/migrate/2_b.rb', 'x'), null);
  hookIn(dir, 'SessionStart', { source: 'compact' });
  assert.match(context(write(dir, 'db/migrate/3_c.rb', 'x')), /down step/);
});

test('nsit remember --task and --when / --when-path write the trigger; it fires on that moment only', () => {
  const dir = project('# app\n');
  process.env.CLAUDE_PROJECT_DIR = dir;
  process.env.NSIT_TODAY = '2026-12-04';
  try {
    const out = [];
    assert.equal(main(['remember', '--role', 'user', '--rule', 'Post in the team channel first', '--because', 'support must know about downtime', '--situation', 'after a surprise deploy', '--when', 'make deploy'], (s) => out.push(s)), 0, out.join('\n'));
    assert.equal(main(['remember', '--role', 'user', '--rule', 'Bump the API version in openapi.yaml', '--because', 'clients cache by version', '--situation', 'after a client broke', '--task', 'release', '--new'], (s) => out.push(s)), 0, out.join('\n'));
    assert.equal(main(['remember', '--role', 'user', '--rule', 'Keep the seed data small', '--because', 'CI loads it on every run', '--situation', 'CI got slow', '--when-path', 'db/seeds/**', '--new'], (s) => out.push(s)), 0, out.join('\n'));
    const t = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
    assert.match(t, /onbash:make\+deploy/);
    assert.match(t, /task:release/);
    assert.match(t, /onpath:db\/seeds\/\*\*/);
    assert.match(out.join('\n'), /shown when/);
    assert.match(context(bash(dir, 'make deploy')), /team channel/);
    assert.match(context(bash(dir, 'git tag v2.0.0')), /openapi\.yaml/);
    assert.match(context(write(dir, 'db/seeds/users.sql', 'x')), /seed data small/);
    assert.equal(bash(dir, 'make test'), null);
    const bad = [];
    assert.equal(main(['remember', '--role', 'user', '--rule', 'x', '--because', 'y', '--situation', 'z', '--task', 'lunch', '--new'], (s) => bad.push(s)), 2, 'an unknown task kind is refused');
    assert.match(bad.join('\n'), /migration, release, commit/);
  } finally { delete process.env.CLAUDE_PROJECT_DIR; delete process.env.NSIT_TODAY; }
});

test('a task rule that is also a guard: the guard\'s refusal wins, and the task text is not added to it', () => {
  const kept = '- Never run `npm publish` from a laptop when releasing, because releases go through CI. (user, 2026-12-04, after a bad publish; applies to the whole project) <!-- m:pub111 -->';
  const dir = project(md(kept));
  const r = bash(dir, 'npm publish');
  assert.equal(decision(r), 'deny');
});
