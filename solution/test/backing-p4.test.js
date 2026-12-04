// Phase 4 item 4: when a kept rule could be enforced by a lint the project already has, Claude offers it once.
// The plugin writes no code: it only says where and what, and Claude adds it if the person agrees.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');
const B = require('../lib/backing');

function project(md, files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-backing-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  if (md != null) fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
  return dir;
}
const MOMENT = '- Never import `moment`, because it is deprecated; use `date-fns`. (user, 2026-12-04, while formatting dates; applies to the whole project) <!-- m:mmm111 -->';
const LOG = '- Never call `console.log` in src, because logs go through `logger`. (user, 2026-12-04, while adding logging; applies to the whole project) <!-- m:lll222 -->';
const REQ = '- Never import `requests`, because the project uses `httpx`. (user, 2026-12-04, while calling the API; applies to the whole project) <!-- m:rrr333 -->';
const RESET = '- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-04, while cleaning the database; applies to the whole project) <!-- m:aaa444 -->';
const md = (...ls) => '# app\n\n## Project memory\n\n' + ls.join('\n') + '\n';
const ESLINT = { 'eslint.config.mjs': 'export default [\n  { rules: { semi: "error" } },\n];\n' };

function hookIn(dir, event, obj, session = 's1') {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(event, JSON.stringify({ session_id: session, cwd: dir, hook_event_name: event, ...obj })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const context = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';
const kept = (dir) => hookIn(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: "nsit remember --rule 'x' --because 'y' --situation 'z'" }, tool_response: { stdout: 'kept m:mmm111 in CLAUDE.md:5', stderr: '' } });

test('linters the project already has', () => {
  assert.deepEqual(B.linters(project('# a\n', ESLINT)).map((l) => l.kind), ['eslint']);
  assert.deepEqual(B.linters(project('# a\n', { 'biome.json': '{}' })).map((l) => l.kind), ['biome']);
  assert.deepEqual(B.linters(project('# a\n', { 'pyproject.toml': '[tool.ruff]\nline-length = 100\n' })).map((l) => l.kind), ['ruff']);
  assert.deepEqual(B.linters(project('# a\n', { 'package.json': '{"eslintConfig": {"rules": {}}}' })).map((l) => l.kind), ['eslint']);
  assert.deepEqual(B.linters(project('# a\n', { 'pyproject.toml': '[tool.black]\n' })), []);
  assert.deepEqual(B.linters(project('# a\n')), []);
});

test('after a kept import ban, Claude is told it could live in the ESLint config: where, what, ask first', () => {
  const dir = project(md(MOMENT), ESLINT);
  const t = context(kept(dir));
  assert.match(t, /m:mmm111/);
  assert.match(t, /eslint\.config\.mjs/);
  assert.match(t, /no-restricted-imports/);
  assert.match(t, /moment/);
  assert.match(t, /[Aa]sk the person|[Oo]ffer it to the person/);
  assert.match(t, /only if they agree/);
  assert.equal(fs.readFileSync(path.join(dir, 'eslint.config.mjs'), 'utf8'), ESLINT['eslint.config.mjs'], 'the plugin writes nothing');
  assert.doesNotMatch(context(kept(dir)), /no-restricted-imports/, 'offered once');
});

test('a code-token ban maps to no-restricted-properties; Biome and Ruff get their own rule names', () => {
  assert.match(context(kept(project(md(LOG), ESLINT))), /no-restricted-properties[\s\S]*console[\s\S]*log/);
  assert.match(context(kept(project(md(MOMENT), { 'biome.json': '{ "linter": { "enabled": true } }' }))), /noRestrictedImports/);
  const t = context(kept(project(md(REQ), { 'pyproject.toml': '[tool.ruff]\nline-length = 100\n' })));
  assert.match(t, /banned-api/);
  assert.match(t, /TID251/);
  assert.match(t, /requests/);
});

test('no offer: no linter, a linter that already names it, a command or path rule', () => {
  assert.doesNotMatch(context(kept(project(md(MOMENT)))), /no-restricted/);
  assert.doesNotMatch(context(kept(project(md(MOMENT), { 'eslint.config.mjs': 'export default [{ rules: { "no-restricted-imports": ["error", "moment"] } }];\n' }))), /no-restricted-imports/);
  assert.doesNotMatch(context(kept(project(md(RESET), ESLINT))), /eslint/i);
});

test('the person\'s own lines are never offered', () => {
  const dir = project('# app\n\n- Do not import `moment`; use `date-fns`.\n', ESLINT);
  assert.doesNotMatch(context(kept(dir)), /no-restricted-imports/);
  assert.doesNotMatch(context(hookIn(dir, 'SessionStart', { source: 'startup' })), /no-restricted-imports/);
});

test('SessionStart offers at most one older line not yet offered, once', () => {
  const dir = project(md(MOMENT, LOG), ESLINT);
  const a = context(hookIn(dir, 'SessionStart', { source: 'startup' }, 'a'));
  assert.equal((a.match(/no-restricted-(imports|properties)/g) || []).length > 0, true);
  assert.ok(!(/m:mmm111/.test(a) && /m:lll222/.test(a)), 'one per session');
  const b = context(hookIn(dir, 'SessionStart', { source: 'startup' }, 'b'));
  const c = context(hookIn(dir, 'SessionStart', { source: 'startup' }, 'c'));
  assert.ok(/m:mmm111|m:lll222/.test(b), 'the other one next session');
  assert.doesNotMatch(c, /no-restricted/, 'nothing left to offer');
});
