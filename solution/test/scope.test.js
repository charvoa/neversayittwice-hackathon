// Scope at the moment of use: folder rules shown when a file in scope is edited (main agent or subagent),
// never elsewhere and never in a briefing; misplaced CLAUDE.md lines are moved to a `paths:` file.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const scope = require('../lib/scope');

const ROOT = path.join(__dirname, '..');
const SHIM = path.join(ROOT, 'bin', 'nsit-hook');
const BIN = path.join(ROOT, 'bin', 'nsit');
const FIX = path.join(__dirname, 'fixtures', 'hooks');

function put(dir, file, text) {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
}
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
const API_RULE = '- Check the input of every exported function and throw a TypeError on bad input, because the UI passes raw form data. (user, 2026-12-04, agreed while adding orders; applies to src/api/**) <!-- m:a11111 -->';
const API_RULE2 = '- Return plain objects, never classes, because the mobile app serialises them. (user, 2026-12-04, agreed in review; applies to src/api/**) <!-- m:a22222 -->';
const API_RULE3 = '- Keep each endpoint in its own file, because reviews stay small. (user, 2026-12-04, agreed in review; applies to src/api/**) <!-- m:a33333 -->';
function project(extraMd = '') {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-scope-')));
  put(dir, 'CLAUDE.md', '# plantshop\n\n- Prices are integers in pence; format them with `formatPrice` from `src/lib/money.ts`.\n' + extraMd);
  put(dir, 'src/api/orders.ts', 'export {}\n');
  put(dir, 'src/ui/ProductCard.ts', 'export {}\n');
  put(dir, 'src/ui/checkout/CheckoutPage.ts', 'export {}\n');
  put(dir, 'src/lib/money.ts', 'export {}\n');
  put(dir, '.claude/rules/memory/src-api.md', '---\npaths:\n  - "src/api/**"\n---\n\n# Rules for src/api/**\n\n' + [API_RULE, API_RULE2, API_RULE3].join('\n') + '\n');
  return dir;
}
const dataDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
function hook(event, input, dir, data) {
  const r = spawnSync('sh', [SHIM, event], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, CLAUDE_PLUGIN_DATA: data, CLAUDE_PLUGIN_ROOT: ROOT } });
  return r.stdout.trim() ? JSON.parse(r.stdout) : null;
}
const ctx = (j) => (j && j.hookSpecificOutput && j.hookSpecificOutput.additionalContext) || '';
function fixture(name, dir, patch = {}) {
  const obj = JSON.parse(fs.readFileSync(path.join(FIX, name + '.json'), 'utf8').split('/home/user/project').join(dir));
  for (const [k, v] of Object.entries(patch)) obj[k] = k === 'tool_input' ? { ...obj.tool_input, ...v } : v;
  return obj;
}
const edit = (dir, file, patch = {}) => fixture('pre-edit', dir, { tool_input: { file_path: path.join(dir, file), old_string: 'export {}', new_string: 'export const x = 1' }, ...patch });
function nsit(dir, ...args) {
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-04' } });
  return { code: r.status, out: r.stdout + r.stderr };
}

test('folderScope: a rule about one folder, not a rule that merely names a file', () => {
  const dir = project();
  assert.equal(scope.folderScope(dir, 'Every exported function in src/api must throw a TypeError on bad input'), 'src/api/**');
  assert.equal(scope.folderScope(dir, 'Leave src/ui/checkout alone until the redesign merges'), 'src/ui/checkout/**');
  assert.equal(scope.folderScope(dir, 'Under `src/ui/`, components return HTML strings'), 'src/ui/**');
  assert.equal(scope.folderScope(dir, 'Format prices with formatPrice from src/lib/money.ts'), null);
  assert.equal(scope.folderScope(dir, 'Use pnpm for and/or everything'), null);
  assert.equal(scope.folderScope(dir, 'Every handler in src/server must log'), null, 'no such folder');
  assert.equal(scope.folderScope(dir, 'Code in src/api and src/ui must be typed'), null, 'two folders: project-wide');
});

test('Edit in scope: at most 2 folder rules, once per session and agent', () => {
  const dir = project();
  const d = dataDir();
  const first = ctx(hook('PreToolUse', edit(dir, 'src/api/orders.ts'), dir, d));
  assert.match(first, /TypeError/);
  assert.match(first, /src\/api/);
  assert.equal((first.match(/^- /gm) || []).length, 2);
  const second = ctx(hook('PreToolUse', edit(dir, 'src/api/orders.ts'), dir, d));
  assert.doesNotMatch(second, /TypeError|plain objects/);
  assert.match(second, /own file/, 'the third rule comes on the next edit');
  assert.equal(ctx(hook('PreToolUse', edit(dir, 'src/api/orders.ts'), dir, d)), '');
  const sub = ctx(hook('PreToolUse', edit(dir, 'src/api/orders.ts', { agent_id: 'agent-1', agent_type: 'general-purpose' }), dir, d));
  assert.match(sub, /TypeError/, 'a subagent has its own context, so it is told again');
});

test('Edit, Write or NotebookEdit outside the scope: nothing about the API rule', () => {
  const dir = project();
  const d = dataDir();
  assert.equal(ctx(hook('PreToolUse', edit(dir, 'src/ui/ProductCard.ts'), dir, d)), '');
  const w = fixture('pre-write', dir, { tool_input: { file_path: path.join(dir, 'src/ui/checkout/New.ts'), content: 'x' } });
  assert.equal(ctx(hook('PreToolUse', w, dir, d)), '');
  const nb = fixture('pre-edit', dir, { tool_name: 'NotebookEdit', tool_input: { notebook_path: path.join(dir, 'src/ui/n.ipynb'), new_source: 'x' } });
  assert.equal(ctx(hook('PreToolUse', nb, dir, d)), '');
});

test('compaction resets what was shown, so the rule comes back at the next edit', () => {
  const dir = project();
  const d = dataDir();
  const sid = fixture('pre-edit', dir).session_id;
  hook('PreToolUse', edit(dir, 'src/api/orders.ts'), dir, d);
  hook('SessionStart', fixture('session-start', dir, { session_id: sid, source: 'compact' }), dir, d);
  assert.match(ctx(hook('PreToolUse', edit(dir, 'src/api/orders.ts'), dir, d)), /TypeError/);
});

test('a write to an instruction file keeps its own guard and gets no reminder', () => {
  const dir = project();
  const j = hook('PreToolUse', fixture('pre-edit', dir), dir, dataDir());
  assert.ok(j === null || !/TypeError/.test(JSON.stringify(j)));
});

test('a subagent sent to src/ui gets the summary and no API rule; one sent to src/api gets it', () => {
  const dir = project();
  const d = dataDir();
  hook('PreToolUse', fixture('pre-agent', dir, { tool_input: { prompt: 'Add a title parameter to src/ui/checkout/CheckoutPage.ts', description: 'ui', subagent_type: 'general-purpose' } }), dir, d);
  const ui = ctx(hook('SubagentStart', fixture('subagent-start', dir, { agent_id: 'ag-ui' }), dir, d));
  assert.match(ui, /never-say-it-twice/);
  assert.match(ui, /folder rules/i);
  assert.doesNotMatch(ui, /TypeError|plain objects|own file/);
  hook('PreToolUse', fixture('pre-agent', dir, { tool_input: { prompt: 'Add cancelOrder to src/api/orders.ts', description: 'api', subagent_type: 'general-purpose' } }), dir, d);
  const api = ctx(hook('SubagentStart', fixture('subagent-start', dir, { agent_id: 'ag-api' }), dir, d));
  assert.match(api, /TypeError/);
  const sid = fixture('subagent-start', dir).session_id; // a subagent's tool calls carry the parent's session id
  const again = ctx(hook('PreToolUse', edit(dir, 'src/api/orders.ts', { session_id: sid, agent_id: 'ag-api', agent_type: 'general-purpose' }), dir, d));
  assert.doesNotMatch(again, /TypeError/, 'already given to that subagent at its start');
});

// Expectation changed in session 22 (person's choice): the briefing lists each kept folder rule's rule part, on one line
// that starts with its folder; never its reason, never as a project-wide line.
test('the SessionStart briefing holds a folder rule only as an index line with its folder, never its reason', () => {
  const dir = project();
  const c = ctx(hook('SessionStart', fixture('session-start', dir), dir, dataDir()));
  for (const l of c.split('\n').filter((x) => /TypeError|plain objects|own file/.test(x))) assert.match(l, /^- src\/[\w/]+\*\*: /, l);
  assert.doesNotMatch(c, /raw form data/);
});

test('the person\'s own folder line is not proposed for a move; nsit move still does it on request, with no copy left', () => {
  const dir = project('- In src/ui, components return HTML strings, never DOM nodes.\n');
  const c = ctx(hook('SessionStart', fixture('session-start', dir), dir, dataDir()));
  assert.doesNotMatch(c, /only applies to/, 'decision of 4 Dec: never move the person\'s own lines unasked');
  const r = nsit(dir, 'move', 'CLAUDE.md:4', '--paths', 'src/ui/**');
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(read(dir, 'CLAUDE.md'), /HTML strings/);
  assert.match(read(dir, '.claude/rules/memory/src-ui.md'), /paths:\n  - "src\/ui\/\*\*"[\s\S]*- In src\/ui, components return HTML strings, never DOM nodes\./);
  assert.match(read(dir, '.claude/memory/HISTORY.md'), /moved from CLAUDE\.md to \.claude\/rules\/memory\/src-ui\.md/);
  assert.doesNotMatch(ctx(hook('SessionStart', fixture('session-start', dir), dir, dataDir())), /only applies to/);
});

test('nsit move keeps a kept line\'s id and end, and rewrites where it applies', () => {
  const line = '- Leave src/ui/checkout alone, because the redesign rewrites it. (user, 2026-12-04, asked during the redesign; applies to the whole project; ends when the redesign branch is merged) <!-- m:c44444 ends:branch_merged=redesign -->';
  const dir = project('\n## Project memory\n\n' + line + '\n');
  const r = nsit(dir, 'move', 'm:c44444', '--paths', 'src/ui/checkout/**');
  assert.equal(r.code, 0, r.out);
  assert.match(read(dir, '.claude/rules/memory/src-ui-checkout.md'), /applies to src\/ui\/checkout\/\*\*; ends when the redesign branch is merged\) <!-- m:c44444 ends:branch_merged=redesign -->/);
  assert.doesNotMatch(read(dir, 'CLAUDE.md'), /c44444/);
});

test('remember refuses a folder rule with no --paths, and names both ways forward', () => {
  const dir = project();
  const base = ['remember', '--role', 'user', '--rule', 'Every handler in src/api must log the request id', '--because', 'support traces requests by it', '--situation', 'agreed while adding orders'];
  const r = nsit(dir, ...base);
  assert.equal(r.code, 3, r.out);
  assert.match(r.out, /--paths "src\/api\/\*\*"/);
  assert.match(r.out, /--scope "the whole project"/);
  assert.doesNotMatch(read(dir, 'CLAUDE.md'), /request id/);
  const ok = nsit(dir, ...base, '--scope', 'the whole project');
  assert.equal(ok.code, 0, ok.out);
});

test('a rule already shown because the message named the file is not repeated at the edit', () => {
  const dir = project();
  const d = dataDir();
  const sid = fixture('pre-edit', dir).session_id;
  const p = ctx(hook('UserPromptSubmit', fixture('user-prompt-submit', dir, { session_id: sid, prompt: 'Add cancelOrder to src/api/orders.ts' }), dir, d));
  assert.match(p, /TypeError/);
  const e = ctx(hook('PreToolUse', edit(dir, 'src/api/orders.ts'), dir, d));
  assert.doesNotMatch(e, /TypeError/);
});
