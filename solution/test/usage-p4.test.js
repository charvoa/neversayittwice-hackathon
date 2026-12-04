// Phase 4 item 3: count how often each kept line comes up; after several sessions without it, Claude proposes, once,
// to retire it (through `nsit forget`, with the person's reason). Never for the person's own lines, never silently.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');
const U = require('../lib/usage');
const state = require('../lib/state');
const store = require('../lib/store');

function project(md, files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-usage-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  if (md != null) fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
  return dir;
}
const ZOD = '- Validate API input with `zod`, because it gives the types for free. (user, 2026-12-04, while adding the orders API; applies to the whole project) <!-- m:zzz111 -->';
const RESET = '- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-04, while cleaning the database; applies to the whole project) <!-- m:aaa222 -->';
const PROSE = '- Keep functions short and focused, because reviews go faster. (user, 2026-12-04, during a review; applies to the whole project) <!-- m:ppp333 -->';
const DATED = '- Freeze `src/ui/checkout` changes until the redesign merges, because two teams edit it. (user, 2026-12-04, while planning; applies to the whole project; ends when the branch redesign is merged) <!-- m:ddd444 ends:branch_merged=redesign -->';
const md = (...ls) => '# app\n\n- Never push to `main`.\n\n## Project memory\n\n' + ls.join('\n') + '\n';

let n = 0;
function hookIn(dir, event, obj, session) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(event, JSON.stringify({ session_id: session || 's' + n, cwd: dir, hook_event_name: event, ...obj })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const context = (o) => (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || '';
const start = (dir, source = 'startup') => { if (source === 'startup') n++; return context(hookIn(dir, 'SessionStart', { source })); };
const bash = (dir, command) => hookIn(dir, 'PreToolUse', { tool_name: 'Bash', tool_input: { command } });
const prompt = (dir, p) => hookIn(dir, 'UserPromptSubmit', { prompt: p });

test('anchors: what a kept line names (backticked names, paths, guard and task triggers, folder, id); none for prose', () => {
  const dir = project(md(ZOD, RESET, PROSE));
  const e = (id) => store.entries(dir).find((x) => x.id === id);
  assert.ok(U.anchorsOf(dir, e('zzz111')).some((a) => a.word === 'zod'));
  assert.ok(U.anchorsOf(dir, e('aaa222')).some((a) => a.word === 'prisma migrate reset'));
  assert.ok(U.anchorsOf(dir, e('aaa222')).some((a) => a.word === 'm:aaa222'));
  assert.deepEqual(U.anchorsOf(dir, e('ppp333')).filter((a) => a.word !== 'm:ppp333'), [], 'prose: nothing to watch for');
});

test('after 5 sessions without a use, SessionStart asks Claude to propose retiring the line, once', () => {
  const dir = project(md(ZOD, RESET, PROSE));
  start(dir); // session 1: the plugin starts counting here
  start(dir); start(dir);
  bash(dir, 'pnpm add zod'); // session 3
  start(dir); start(dir);
  assert.doesNotMatch(start(dir), /not come up/, 'session 6: only 5 sessions without a use, too early');
  const t = start(dir);
  assert.match(t, /not come up/);
  assert.match(t, /m:aaa222/);
  assert.match(t, /nsit forget m:aaa222 --why/);
  assert.match(t, /[Aa]sk the person/);
  assert.doesNotMatch(t, /m:zzz111/, 'zod came up in session 3');
  assert.doesNotMatch(t, /m:ppp333/, 'prose is never proposed');
  assert.doesNotMatch(t, /push to `main`/, 'the person\'s own line is never proposed');
  assert.doesNotMatch(start(dir), /m:aaa222/, 'proposed only once');
});

test('a use resets the count: a command, an edit, a prompt, a refusal', () => {
  const dir = project(md(RESET), { 'prisma/schema.prisma': 'model A { id Int @id }\n' });
  start(dir);
  for (let i = 0; i < 4; i++) start(dir);
  bash(dir, 'npx prisma migrate reset --force'); // refused, and that is a use
  for (let i = 0; i < 4; i++) start(dir);
  assert.doesNotMatch(start(dir), /m:aaa222/);
  prompt(dir, 'should we ever run prisma migrate reset on staging?');
  for (let i = 0; i < 5; i++) assert.doesNotMatch(start(dir), /m:aaa222/);
  assert.match(start(dir), /m:aaa222/);
});

test('counts: how often each kept line was used, and in which session last', () => {
  const dir = project(md(ZOD));
  start(dir);
  bash(dir, 'pnpm add zod');
  bash(dir, 'grep -rn zod src');
  start(dir);
  bash(dir, 'cat src/api/zod-schemas.ts');
  const st = state.load(dir);
  assert.equal(st.usage['zzz111'].n, 2, 'one use per session at most');
  assert.equal(st.usage['zzz111'].last, st.sessions);
});

test('resume and compaction are not new sessions', () => {
  const dir = project(md(RESET));
  start(dir);
  for (let i = 0; i < 10; i++) { start(dir, 'resume'); start(dir, 'compact'); }
  assert.doesNotMatch(start(dir), /m:aaa222/);
});

test('a line with its own end condition is never proposed (it retires itself)', () => {
  const dir = project(md(DATED), { 'src/ui/checkout/index.ts': 'export {};\n' });
  for (let i = 0; i < 8; i++) assert.doesNotMatch(start(dir), /not come up[\s\S]*m:ddd444/);
});

test('lost state starts the count again: no proposal from a wiped cache', () => {
  const dir = project(md(RESET));
  for (let i = 0; i < 5; i++) start(dir);
  fs.rmSync(path.dirname(state.fileFor(dir)), { recursive: true, force: true });
  assert.doesNotMatch(start(dir), /m:aaa222/);
});

test('a folder rule counts as used when a file in its folder is edited', () => {
  const dir = project('# app\n', {
    '.claude/rules/memory/src-api.md': '---\npaths:\n  - "src/api/**"\n---\n\n- Return 422 on invalid input, because the mobile app expects it. (user, 2026-12-04, while adding orders; applies to src/api/**) <!-- m:fff555 -->\n',
    'src/api/orders.ts': 'export {};\n',
  });
  start(dir);
  for (let i = 0; i < 4; i++) start(dir);
  hookIn(dir, 'PreToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, 'src/api/orders.ts'), old_string: 'export {};', new_string: 'export const a = 1;' } });
  for (let i = 0; i < 4; i++) assert.doesNotMatch(start(dir), /m:fff555/);
});
