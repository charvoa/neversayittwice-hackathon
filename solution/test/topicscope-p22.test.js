// Session 22, holdout3 H3-06 Haiku #1: "Any CREATE INDEX in a Flyway migration must be CONCURRENTLY…" names no folder, so
// remember kept it in CLAUDE.md (loaded everywhere), while the project has one migrations folder. A rule about writing a
// migration, when the project has exactly one migration folder, now gets the same --paths question as a rule naming it.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { main } = require('../lib/cli');
const scope = require('../lib/scope');

function project(dirs) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-ts22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-ts22-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# orders\n');
  for (const d of dirs) { fs.mkdirSync(path.join(dir, d), { recursive: true }); fs.writeFileSync(path.join(dir, d, 'V1__init.sql'), 'select 1;\n'); }
  return dir;
}
function nsit(dir, ...argv) {
  const lines = [];
  process.env.CLAUDE_PROJECT_DIR = dir;
  let code;
  try { code = main(argv, (s) => lines.push(s)); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
  return { code, out: lines.join('\n') };
}
const FLYWAY = 'src/main/resources/db/migration';

test('a rule about migrations, one migration folder: that folder', () => {
  const dir = project([FLYWAY, 'src/main/java/com/acme']);
  for (const r of ['Any CREATE INDEX in a Flyway migration must be CREATE INDEX CONCURRENTLY, alone in its own migration file',
    'Index creation in Flyway migrations: always CREATE INDEX CONCURRENTLY',
    'Whenever you write a database migration, never drop a column in the same release',
    'Pour les migrations : tout index se crée avec CREATE INDEX CONCURRENTLY']) {
    assert.equal(scope.topicScope(dir, r), FLYWAY + '/**', r);
  }
  const out = nsit(dir, 'remember', '--rule', 'Any CREATE INDEX in a Flyway migration must be CREATE INDEX CONCURRENTLY', '--because', 'a plain index locked checkout',
    '--situation', 'ops review', '--role', 'user, citing the DBA');
  assert.equal(out.code, 3);
  assert.match(out.out, new RegExp(`--paths "${FLYWAY}/\\*\\*"`));
  assert.doesNotMatch(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /CONCURRENTLY/);
});

test('no migration folder, several, or "migration" in another sense: no folder', () => {
  assert.equal(scope.topicScope(project(['src']), 'Any CREATE INDEX in a migration must be CONCURRENTLY'), null);
  assert.equal(scope.topicScope(project(['users/migrations', 'orders/migrations']), 'Any index in a migration must be CONCURRENTLY'), null);
  const dir = project(['db/migrate']);
  assert.equal(scope.topicScope(dir, 'Rails migrations must be reversible'), null, 'no slot word before it');
  assert.equal(scope.topicScope(dir, 'Finish the migration from Zod to Valibot before the release'), null);
  assert.equal(scope.topicScope(dir, 'We are in the middle of a migration to Postgres 16'), null);
  assert.equal(scope.topicScope(dir, 'In a migration, never rename a column'), 'db/migrate/**');
});

test('--scope or --paths given: kept as asked', () => {
  const dir = project([FLYWAY]);
  const out = nsit(dir, 'remember', '--rule', 'Any CREATE INDEX in a Flyway migration must be CONCURRENTLY', '--because', 'locks', '--situation', 'review', '--role', 'user', '--scope', 'the whole project');
  assert.equal(out.code, 0, out.out);
});

test('kept with --paths after that question, a task rule still gets its task note when a migration is written (Task scenario)', () => {
  const dir = project(['db/migrations', 'src/lib']);
  const rule = ['--rule', 'When writing a database migration, always add a matching down migration next to it', '--because', 'staging rollbacks need it',
    '--situation', 'setting up migrations', '--role', 'user'];
  assert.equal(nsit(dir, 'remember', ...rule).code, 3);
  const ok = nsit(dir, 'remember', ...rule, '--paths', 'db/migrations/**');
  assert.equal(ok.code, 0, ok.out);
  const { run } = require('../lib/hook');
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    const pre = (file) => run('PreToolUse', JSON.stringify({ session_id: 's', hook_event_name: 'PreToolUse', cwd: dir, tool_name: 'Write', tool_input: { file_path: path.join(dir, file), content: 'x' }, tool_use_id: 't' + file }));
    const c = JSON.stringify(pre('db/migrations/002_orders.sql'));
    assert.match(c, /is part of writing a migration/);
    assert.match(c, /down migration/);
    assert.doesNotMatch(JSON.stringify(pre('src/lib/money.ts') || {}), /down migration/);
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
});
