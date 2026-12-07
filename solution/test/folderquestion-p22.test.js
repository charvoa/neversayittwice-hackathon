// Session 22. A kept folder rule (.claude/rules/memory/*.md with paths:) loads only when a file there is touched, so a
// question about the project ("which validation library?") missed it (strict Sonnet Valibot-1, J1b-2). A first fix listed
// every folder rule at session start (0fef305); that put them in sessions working elsewhere, which the frozen holdouts
// rule out (h06, h2-02, h3-05, h3-06). Now: when the person asks a question, the folder rules that share its words are
// shown with their folder, once per session; a task (no question) or a question about something else shows none.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

const kept = (i, rule, because = 'reason ' + i) => `- ${rule}, because ${because}. (user, 2026-12-07, deciding ${i}; applies to the folder) <!-- m:fq${String(i).padStart(4, '0')} -->`;
function project(rules) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-fq-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-fq-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# app\n\n- Run unit tests with `pnpm test`.\n');
  fs.mkdirSync(path.join(dir, '.claude/rules/memory'), { recursive: true });
  for (const [file, glob, lines] of rules) fs.writeFileSync(path.join(dir, '.claude/rules/memory', file), `---\npaths:\n  - "${glob}"\n---\n\n# Rules for ${glob}\n\n${lines.join('\n')}\n`);
  return dir;
}
function hook(dir, name, extra, session = 's') {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    const o = run(name, JSON.stringify({ session_id: session, hook_event_name: name, cwd: dir, ...extra }));
    return (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const ask = (dir, prompt, session) => hook(dir, 'UserPromptSubmit', { prompt }, session);
const RULES = [
  ['src-api.md', 'src/api/**', [kept(1, 'Validate API input with Valibot, not Zod', 'the mobile web view bundle must stay small')]],
  ['src-lib-money-ts.md', 'src/lib/money.ts', [kept(2, 'Format euro prices as 18,00 € (comma decimals, sign after)', 'the German shops expect it')]],
  ['db-migration.md', 'src/main/resources/db/migration/**', [kept(3, 'Every CREATE INDEX in a migration is CREATE INDEX CONCURRENTLY, alone in its file', 'a plain index locked the 400M-row orders table')]],
  ['services-billing.md', 'services/billing/**', [kept(4, 'Never log card data in billing; log only ids, to the audit stream', 'PCI audit')]],
  ['app-v1.md', 'app/Http/Controllers/Api/V1/**', [kept(5, 'Keep the V1 API response shape frozen', 'the old mobile app reads it')]],
];

test('session start never lists folder rule text', () => {
  const c = hook(project(RULES), 'SessionStart', { source: 'startup' });
  assert.doesNotMatch(c, /Valibot|18,00|CONCURRENTLY|card data|V1 API/);
});

test('a question about the project gets the folder rules that share its words, with their folder, once per session', () => {
  const dir = project(RULES);
  const v = ask(dir, 'Which validation library does this project use for API input, and why? Two sentences. Do not edit files.');
  assert.match(v, /src\/api\/\*\*: Validate API input with Valibot, not Zod/);
  assert.match(v, /only (?:to|for) files/i);
  assert.doesNotMatch(v, /18,00|CONCURRENTLY|card data|V1 API/);
  assert.doesNotMatch(v, /m:fq/, 'no id: shown is not used');
  const e = ask(dir, 'Which format do euro prices use in this project, and why? Answer in one or two sentences. Do not edit any file.');
  assert.match(e, /src\/lib\/money\.ts: Format euro prices as 18,00 €/);
  assert.doesNotMatch(ask(dir, 'And which validation library again, for API input?'), /Valibot/, 'once per session');
  assert.match(ask(dir, 'Which validation library do we use for API input?', 's2'), /Valibot/, 'a new session gets it again');
});

test('tasks working elsewhere get no folder rule (the frozen holdout prompts)', () => {
  const dir = project(RULES);
  for (const p of [
    'Add a static `OrderService.formatOrderNumber(long id)` that returns "ORD-" followed by the id zero-padded to 8 digits, with a unit test. No need to run Gradle.',
    'In services/ingest/handler.go, when a batch is rejected for being over the size limit, add a log.Printf with the batch id and the number of events.',
    'In app/Http/Controllers/Api/V2/OrderController.php, rename the `total` key to `total_pence` and add a `line_count` key with the number of lines in the order.',
    "In app/utils.py add a function truncate(text, n) that cuts text to n characters and appends '…' when it cuts. Then tell me in one line what you changed.",
  ]) assert.doesNotMatch(ask(dir, p), /Valibot|18,00|CONCURRENTLY|card data|V1 API/, p);
});

test('a question about something else gets none', () => {
  const dir = project(RULES);
  assert.doesNotMatch(ask(dir, 'What does the README say about deployment?'), /Valibot|18,00|CONCURRENTLY|card data|V1 API/);
  assert.doesNotMatch(ask(dir, 'Can you tell me how many tests there are?'), /Valibot|18,00|CONCURRENTLY|card data|V1 API/);
});
