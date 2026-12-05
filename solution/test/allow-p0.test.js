// P0 (review of 4 Dec): the plugin auto-allows a change to an instruction file only when it keeps every line the
// person wrote, and never touches anything outside the project (Write ../x/CLAUDE.md, nsit forget ../x/CLAUDE.md:2).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const SHIM = path.join(ROOT, 'bin', 'nsit-hook');
const BIN = path.join(ROOT, 'bin', 'nsit');
const MD = '# plantshop\n\n- Run unit tests with `pnpm test`.\n- Prices are integers in pence.\n';
const FULL = '- Use Zod, because it is typed. (user, 2026-12-04, said in chat; applies to the whole project) <!-- m:a1b2c3 -->';

function env() {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-allow-')));
  const dir = path.join(base, 'project');
  const outside = path.join(base, 'other');
  fs.mkdirSync(dir); fs.mkdirSync(outside);
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), MD);
  fs.writeFileSync(path.join(outside, 'CLAUDE.md'), MD);
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  return { dir, outside, data };
}
function pre(e, tool, tool_input) {
  const r = spawnSync('sh', [SHIM, 'PreToolUse'], {
    input: JSON.stringify({ session_id: 's1', cwd: e.dir, hook_event_name: 'PreToolUse', tool_name: tool, tool_input }), encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: e.dir, CLAUDE_PLUGIN_DATA: e.data, CLAUDE_PLUGIN_ROOT: ROOT },
  });
  const j = r.stdout.trim() ? JSON.parse(r.stdout) : null;
  return j && j.hookSpecificOutput && j.hookSpecificOutput.permissionDecision;
}

test('a whole-file Write of CLAUDE.md that drops the person\'s lines is not auto-allowed', () => {
  const e = env();
  assert.notEqual(pre(e, 'Write', { file_path: path.join(e.dir, 'CLAUDE.md'), content: '# wiped\n' }), 'allow');
  assert.equal(pre(e, 'Write', { file_path: path.join(e.dir, 'CLAUDE.md'), content: MD + '\n## Project memory\n\n' + FULL + '\n' }), 'allow', 'keeps every line and adds a full one');
});

test('an Edit that deletes or rewrites a line the person wrote is not auto-allowed', () => {
  const e = env();
  const f = path.join(e.dir, 'CLAUDE.md');
  assert.notEqual(pre(e, 'Edit', { file_path: f, old_string: '- Prices are integers in pence.\n', new_string: '' }), 'allow');
  assert.notEqual(pre(e, 'Edit', { file_path: f, old_string: '- Prices are integers in pence.', new_string: FULL }), 'allow');
  assert.notEqual(pre(e, 'MultiEdit', { file_path: f, edits: [{ old_string: '# plantshop', new_string: '# shop' }] }), 'allow');
  assert.equal(pre(e, 'Edit', { file_path: f, old_string: '- Prices are integers in pence.', new_string: '- Prices are integers in pence.\n\n## Project memory\n\n' + FULL }), 'allow');
});

test('an instruction file outside the project is never auto-allowed', () => {
  const e = env();
  for (const file of [path.join(e.outside, 'CLAUDE.md'), '../other/CLAUDE.md']) {
    assert.notEqual(pre(e, 'Write', { file_path: file, content: MD + '\n' + FULL + '\n' }), 'allow', file);
    assert.notEqual(pre(e, 'Edit', { file_path: file, old_string: '- Prices are integers in pence.', new_string: '- Prices are integers in pence.\n' + FULL }), 'allow', file);
  }
});

test('nsit refuses a file:line reference outside the project and changes nothing there', () => {
  const e = env();
  for (const args of [['forget', '../other/CLAUDE.md:3', '--why', 'x'], ['forget', path.join(e.outside, 'CLAUDE.md') + ':3', '--why', 'x'],
    ['edit', '../other/CLAUDE.md:3', '--rule', 'Use pnpm', '--because', 'it is set', '--role', 'user', '--situation', 'chat'], ['move', '../other/CLAUDE.md:4', '--paths', 'src/**']]) {
    const r = spawnSync(process.execPath, [BIN, ...args], { cwd: e.dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: e.dir, NSIT_TODAY: '2026-12-04' } });
    assert.notEqual(r.status, 0, args.join(' '));
    assert.match(r.stdout + r.stderr, /outside the project/, args.join(' '));
  }
  assert.equal(fs.readFileSync(path.join(e.outside, 'CLAUDE.md'), 'utf8'), MD);
});
