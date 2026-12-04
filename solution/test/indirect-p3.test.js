// Phase 3 (review of 4 Dec, "indirect break"): a refused command or write reached through a make target or a package
// script is the same break. The recipe or script body is checked too; the allowed way (a generator script) still runs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

const KEPT_RESET = '- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-04, while cleaning the database; applies to the whole project) <!-- m:aaa111 -->';
const KEPT_GEN = '- Never edit files in generated/ by hand, because `pnpm gen` overwrites them. (user, 2026-12-04, while changing the API version; applies to the whole project) <!-- m:bbb222 -->';

function project() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-indirect-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.mkdirSync(path.join(dir, 'generated'));
  fs.writeFileSync(path.join(dir, 'generated', 'client.ts'), 'export const API_VERSION = "v1";\n');
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# app\n\n## Project memory\n\n${KEPT_RESET}\n${KEPT_GEN}\n`);
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
    name: 'app', private: true,
    scripts: {
      'db:reset': 'prisma migrate reset --force',
      'db:fresh': 'pnpm run db:reset && pnpm seed',
      seed: 'node seed.mjs',
      gen: 'node scripts/gen.mjs',
      'copy-client': 'cp src/client.ts generated/client.ts',
      pretest: 'npx prisma migrate reset --force',
      test: 'node --test',
      build: 'node build.mjs',
    },
  }, null, 2));
  fs.writeFileSync(path.join(dir, 'Makefile'), [
    '.PHONY: reset fresh client all',
    'all: build',
    'build:',
    '\tnode build.mjs',
    'reset:',
    '\t@echo resetting',
    '\t-npx prisma migrate reset --force',
    'fresh: reset',
    '\tnode seed.mjs',
    'client:',
    '\tcp src/client.ts generated/',
    'again:',
    '\t$(MAKE) reset',
    '',
  ].join('\n'));
  return dir;
}

function bash(dir, command) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    return run('PreToolUse', JSON.stringify({ session_id: 's-' + Math.random(), cwd: dir, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } }));
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const said = (o) => o && o.hookSpecificOutput ? (o.hookSpecificOutput.additionalContext || o.hookSpecificOutput.permissionDecisionReason || '') : '';
const caught = (o) => /prisma migrate reset|generated\//.test(said(o));

test('a package script that runs a refused command is caught, in every spelling', () => {
  const dir = project();
  for (const cmd of ['pnpm db:reset', 'pnpm run db:reset', 'npm run db:reset', 'yarn db:reset', 'pnpm run db:fresh', 'npm test']) {
    assert.ok(caught(bash(dir, cmd)), cmd);
  }
  assert.match(said(bash(dir, 'pnpm db:reset')), /db:reset/, 'the message names the script it went through');
});

test('a make target whose recipe runs a refused command or writes a guarded path is caught', () => {
  const dir = project();
  for (const cmd of ['make reset', 'make fresh', 'make again', 'make -s reset', 'make client', 'pnpm copy-client']) {
    assert.ok(caught(bash(dir, cmd)), cmd);
  }
});

test('the allowed way and unrelated scripts or targets still go through untouched', () => {
  const dir = project();
  for (const cmd of ['pnpm gen', 'pnpm seed', 'pnpm build', 'make build', 'make', 'make nosuchtarget', 'pnpm nosuchscript', 'npm install']) {
    assert.equal(bash(dir, cmd), null, cmd);
  }
});

test('no package.json or Makefile: nothing to follow, nothing breaks', () => {
  const dir = project();
  fs.rmSync(path.join(dir, 'package.json'));
  fs.rmSync(path.join(dir, 'Makefile'));
  assert.equal(bash(dir, 'make reset'), null);
  assert.equal(bash(dir, 'pnpm db:reset'), null);
  fs.writeFileSync(path.join(dir, 'package.json'), '{ not json');
  assert.equal(bash(dir, 'pnpm db:reset'), null);
});

test('a script that calls itself does not loop', () => {
  const dir = project();
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ scripts: { a: 'pnpm b', b: 'pnpm a' } }));
  fs.writeFileSync(path.join(dir, 'Makefile'), 'a: b\n\t$(MAKE) a\nb: a\n\techo b\n');
  assert.equal(bash(dir, 'pnpm a'), null);
  assert.equal(bash(dir, 'make a'), null);
});

test('a refusal never offers the banned route as the alternative', () => {
  const dir = project();
  const RULE = '- Never run `prisma migrate reset` (including via the `db:reset` script), because it wipes the shared dev database. (user, 2026-12-04, while cleaning the database; applies to the whole project) <!-- m:ddd444 -->';
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# app\n\n## Project memory\n\n${RULE}\n`);
  const out = said(bash(dir, 'pnpm db:reset'));
  assert.match(out, /prisma migrate reset/);
  assert.doesNotMatch(out, /Instead: use `db:reset`|use `db:reset`/, out);
  const RULE2 = '- Never run `make reset`, even through `pnpm db:reset`; use `pnpm db:seed` instead, because it wipes the shared dev database. (user, 2026-12-04, while cleaning the database; applies to the whole project) <!-- m:eee555 -->';
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# app\n\n## Project memory\n\n${RULE2}\n`);
  const out2 = said(bash(dir, 'make reset'));
  assert.match(out2, /pnpm db:seed/, out2);
  assert.doesNotMatch(out2, /use `pnpm db:reset`|`pnpm db:reset` or/, out2);
});
