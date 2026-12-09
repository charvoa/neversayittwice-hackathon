// Session 22, the video take (9 Dec): four mistakes seen live, each fixed test-first.
// 1. Claude ran `nsit remember … --paths 'src/api/**'` (the usage example) in a project with no src/api folder: the
//    rule went to a rule file that loads for nothing. A --paths whose folder does not exist is now refused (refuses more).
// 2. After Claude edited data/prices.csv and ran `pnpm gen`, the Stop hook asked for a lesson about generated/, which a
//    kept rule already guards. No ask when a kept rule already guards the rewritten outputs.
// 3. After the redesign branch was merged with a `!` shell command, the first edit of src/money.js still got the reminder
//    of a rule that ends on that merge (the prompt-time sweep was cached). A rule whose end is met now is not applied.
// 4. "What would you like to do next?" made the next prompt "an answer to your question", so a plain task was asked to
//    be kept as a decision. An open "what next" question is not a choice put to the person.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const NSIT = path.join(ROOT, 'bin', 'nsit');
function project() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-vf22-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-vf22-data-'));
  for (const d of ['src', 'generated', 'data', 'db/migrations']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  fs.writeFileSync(path.join(dir, 'src', 'api.js'), 'export const x = 1;\n');
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# plantshop\n');
  const g = (...a) => spawnSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.invalid', ...a], { cwd: dir });
  g('init', '-q', '-b', 'main'); g('add', '-A'); g('commit', '-q', '-m', 'init');
  return { dir, g };
}
const nsit = (dir, ...args) => spawnSync(process.execPath, [NSIT, ...args], { cwd: dir, env: { ...process.env, CLAUDE_PROJECT_DIR: dir }, encoding: 'utf8' });
const REM = ['remember', '--rule', 'Validate all API input with a Zod schema per endpoint', '--because', 'one schema also gives the types', '--situation', 'said in chat', '--role', 'user'];

test('1. --paths naming a folder the project does not have is refused; a real folder or a pure glob is kept', () => {
  const { dir } = project();
  const r = nsit(dir, ...REM, '--paths', 'src/api/**');
  assert.equal(r.status, 3, r.stdout + r.stderr);
  assert.match(r.stdout + r.stderr, /src\/api.*(no such|does not exist|not in this project)/i);
  assert.ok(!fs.existsSync(path.join(dir, '.claude', 'rules', 'memory')), 'nothing written');
  assert.equal(nsit(dir, ...REM, '--paths', 'src/**').status, 0);
  const { dir: d2 } = project();
  assert.equal(nsit(d2, 'remember', '--rule', 'Every migration adds an index concurrently', '--because', 'no table lock', '--situation', 's', '--role', 'user', '--paths', '**/*.sql').status, 0);
});

test('1b. the usage text no longer offers src/api as the example folder', () => {
  const r = nsit(project().dir, '--help');
  assert.doesNotMatch(r.stdout + r.stderr, /src\/api\/\*\*/);
});

const { run } = require('../lib/hook');
function ev(dir, name, extra) {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { return run(name, JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: name, permission_mode: 'acceptEdits', ...extra })); } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}
const BAN = '- Never edit files in `generated/` by hand; change `data/prices.csv` and run `pnpm gen` instead, because pnpm gen overwrites generated/. (user, 2026-12-09, said in chat; applies to the whole project) <!-- m:gen001 -->';
function buildFlow(withBan) {
  const { dir, g } = project();
  fs.writeFileSync(path.join(dir, 'data', 'prices.csv'), 'sku,pence\nfern,1499\n');
  fs.writeFileSync(path.join(dir, 'generated', 'prices.js'), 'export const P = { fern: 1499 };\n');
  if (withBan) fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# plantshop\n\n## Project memory\n\n${BAN}\n`);
  g('add', '-A'); g('commit', '-q', '-m', 'prices');
  ev(dir, 'UserPromptSubmit', { prompt: 'Change the fern price to 1599.' });
  fs.writeFileSync(path.join(dir, 'data', 'prices.csv'), 'sku,pence\nfern,1599\n');
  ev(dir, 'PostToolUse', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, 'data', 'prices.csv'), old_string: '1499', new_string: '1599' }, tool_response: {} });
  fs.writeFileSync(path.join(dir, 'generated', 'prices.js'), 'export const P = { fern: 1599 };\n');
  ev(dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'pnpm gen' }, tool_response: { stdout: '> node scripts/gen-prices.mjs', stderr: '' } });
  const o = ev(dir, 'Stop', { last_assistant_message: 'The fern price is now 1599.' });
  return JSON.stringify(o || {});
}

test('2. a build step rewrote outputs a kept rule already guards: no "keep it" ask at Stop', () => {
  assert.doesNotMatch(buildFlow(true), /rewrote generated\/prices\.js/);
});
test('2b. the same with no rule about generated/: the ask still comes', () => {
  assert.match(buildFlow(false), /rewrote generated\/prices\.js/);
});

const { askedQuestion } = require('../lib/capture');
test('4. an open "what next?" is not a question to settle; a real choice still is', () => {
  for (const m of ['The redesign branch has been merged and deleted.\n\nWhat would you like to do next?',
    'Done. Anything else?', 'All set. Is there anything else you want me to do?', 'Merged. What should I work on next?',
    // take 3 (1.0.4): an open question about "anything", with no choice in it
    'Your uncommitted edits to CLAUDE.md and data/prices.csv are still in the working tree. The merge didn\'t touch them. Do you want to do anything with them next?',
    'Want me to do anything else with these files?'])
    assert.equal(askedQuestion(m), false, m);
  for (const m of ['Should the quote endpoint use Zod or Valibot?', 'Which package manager do you want: pnpm or npm?',
    'Merged. Do you want me to delete the remote branch too?', 'Should new endpoints use anything other than Zod, or keep Zod?',
    'Is there anything in the API you want validated with Valibot instead of Zod?'])
    assert.equal(askedQuestion(m), true, m);
});

test('3. a branch merged outside Claude\'s tools (the ! shell) retires its rule at the very next prompt, within the sweep TTL', () => {
  const { dir, g } = project();
  g('switch', '-qc', 'redesign'); g('commit', '-q', '--allow-empty', '-m', 'wip'); g('switch', '-q', 'main');
  const kept = nsit(dir, 'remember', '--rule', 'Do not edit `src/money.js` until the redesign branch is merged', '--because', 'the redesign rewrites it',
    '--situation', 'said in chat', '--role', 'user', '--ends', 'branch_merged=redesign');
  assert.equal(kept.status, 0, kept.stdout + kept.stderr);
  const id = (kept.stdout.match(/m:([0-9a-f]{6})/) || [])[1];
  g('add', '-A'); g('commit', '-q', '-m', 'rule');
  const first = JSON.stringify(ev(dir, 'UserPromptSubmit', { prompt: 'Thanks, nothing else for now.' }) || {});
  assert.doesNotMatch(first, /kept rule ended/);
  g('merge', '-q', '--no-ff', 'redesign', '-m', 'Merge redesign'); g('branch', '-q', '-d', 'redesign');
  const next = JSON.stringify(ev(dir, 'UserPromptSubmit', { prompt: 'In src/money.js, make formatPrice return "free" for 0 pence.' }) || {});
  assert.match(next, /kept rule ended/);
  assert.ok(id && !fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8').includes('m:' + id));
});
