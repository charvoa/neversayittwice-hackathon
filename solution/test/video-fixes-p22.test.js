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
