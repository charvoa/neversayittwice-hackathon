// Session 22 (person's choice, option a): a kept folder rule (.claude/rules/memory/*.md with paths:) loads only when a
// file there is touched, so "which validation library do we use?" missed it (strict Sonnet Valibot-1, J1b-2). Session
// start now lists the plugin's folder rules, one line each with its folder, marked as applying only there. Ten at most.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

function project(rules) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-fi-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-fi-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# app\n\n- Run unit tests with `pnpm test`.\n');
  if (rules) {
    fs.mkdirSync(path.join(dir, '.claude/rules/memory'), { recursive: true });
    for (const [file, glob, lines] of rules) fs.writeFileSync(path.join(dir, '.claude/rules/memory', file), `---\npaths:\n  - "${glob}"\n---\n\n# Rules for ${glob}\n\n${lines.join('\n')}\n`);
  }
  return dir;
}
const start = (dir) => {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run('SessionStart', JSON.stringify({ session_id: 's', hook_event_name: 'SessionStart', source: 'startup', cwd: dir })).hookSpecificOutput.additionalContext; } finally { delete process.env.CLAUDE_PROJECT_DIR; }
};
const kept = (i, rule) => `- ${rule}, because reason ${i} holds here. (user, 2026-12-07, deciding ${i}; applies to the folder) <!-- m:fi${String(i).padStart(4, '0')} -->`;

test('session start lists each kept folder rule with its folder, as applying only there', () => {
  const ctx = start(project([['src-api.md', 'src/api/**', [kept(1, 'Validate input with Valibot, not Zod')]],
    ['src-lib-money-ts.md', 'src/lib/money.ts', [kept(2, 'Format euro prices as 18,00 €')]]]));
  assert.match(ctx, /src\/api\/\*\*: Validate input with Valibot, not Zod/);
  assert.match(ctx, /src\/lib\/money\.ts: Format euro prices as 18,00 €/);
  assert.match(ctx, /only (?:to|for) files (?:there|under)/i);
});

test('no folder rules: nothing listed; more than ten: ten listed and the rest counted', () => {
  assert.doesNotMatch(start(project(null)), /folder rules kept/i);
  const many = Array.from({ length: 13 }, (_, i) => kept(i, `Folder rule number ${i} for the handlers`));
  const ctx = start(project([['src-api.md', 'src/api/**', many]]));
  assert.equal((ctx.match(/^- src\/api\/\*\*: Folder rule number/gm) || []).length, 10);
  assert.match(ctx, /and 3 more/);
});

test("a person's own folder rule file (no m: id) is not listed: only what the plugin kept", () => {
  const ctx = start(project([['src-ui.md', 'src/ui/**', ['- Use the design tokens from src/ui/tokens.ts.']]]));
  assert.doesNotMatch(ctx, /design tokens/);
});
