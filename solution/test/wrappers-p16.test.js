// Session 16, audit D-9: wrappers the guard missed: `npx pkg@5`, `pnpm --filter x` / `-C dir`, `find -exec`, `sh script.sh`.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

function project(md, files = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-w16-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  for (const [f, t] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); }
  return dir;
}
function bash(dir, command) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run('PreToolUse', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const decision = (o) => o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecision;
const kept = (rule, id) => `- ${rule}, because it wipes the shared dev data. (user, 2026-12-04, while resetting the db; applies to the whole project) <!-- m:${id} -->`;

const CASES = [
  ['Never run `prisma migrate reset`', 'npx prisma@5 migrate reset'],
  ['Never run `prisma migrate reset`', 'npx --yes prisma@5.2.0 migrate reset --force'],
  ['Never run `pnpm db:reset`', 'pnpm --filter api db:reset'],
  ['Never run `pnpm db:reset`', 'pnpm -C packages/api db:reset'],
  ['Never run `pnpm db:reset`', 'pnpm --dir packages/api run db:reset'],
  ['Never run `prettier --write`', "find src -name '*.ts' -exec prettier --write {} +"],
  ['Never run `prisma migrate reset`', 'sh scripts/reset.sh'],
  ['Never run `prisma migrate reset`', 'bash scripts/reset.sh'],
];
CASES.forEach(([rule, cmd], i) => {
  test(`D-9: "${cmd}" is refused by "${rule}"`, () => {
    const dir = project(`# app\n\n${kept(rule, 'w16a0' + i)}\n`, { 'scripts/reset.sh': '#!/bin/sh\nprisma migrate reset --force\n', 'package.json': '{"name":"app","scripts":{"db:reset":"prisma migrate reset"}}\n' });
    assert.equal(decision(bash(dir, cmd)), 'deny');
  });
});

test('D-9: ordinary filtered and dir-scoped commands still pass', () => {
  const dir = project(`# app\n\n${kept('Never run `pnpm db:reset`', 'w16b01')}\n`);
  for (const c of ['pnpm --filter api build', 'pnpm -C packages/api test', 'npx prettier@3 --check .', "find . -name '*.md' -exec wc -l {} +", 'sh -n scripts/x.sh']) assert.notEqual(decision(bash(dir, c)), 'deny', c);
});
