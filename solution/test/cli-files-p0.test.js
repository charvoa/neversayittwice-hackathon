// Audit B-1: `nsit forget/edit/move <file>:<line>` only ever change an instruction file nsit manages (CLAUDE.md,
// CLAUDE.local.md, .claude/rules/**/*.md, .claude/memory/*.md). Any other file in the project is refused and left
// byte-for-byte as it was: `nsit forget package.json:1` used to empty package.json.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const BIN = path.join(__dirname, '..', 'bin', 'nsit');
function project(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-b1-'));
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
  return dir;
}
function nsit(dir, ...args) {
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-05' } });
  return { code: r.status, out: r.stdout + r.stderr };
}
const PKG = '{\n  "name": "shop",\n  "scripts": { "test": "vitest" }\n}\n';
const FILES = {
  'CLAUDE.md': '# shop\n\n- Run tests with `pnpm test`.\n',
  'package.json': PKG,
  'docs/notes.md': '# Notes\n\n- Use pnpm.\n',
  '.claude/memory/HISTORY.md': '# Rules that ended or were replaced\n\n- 2026-12-01: ended in CLAUDE.md: "x". Why: y\n',
  '.claude/settings.json': '{\n  "hooks": {}\n}\n',
};

for (const [file, line] of [['package.json', 1], ['package.json', 2], ['docs/notes.md', 3], ['.claude/memory/HISTORY.md', 3], ['.claude/settings.json', 1], ['./package.json', 1]]) {
  for (const cmd of [['forget', `${file}:${line}`, '--why', 'x'], ['edit', `${file}:${line}`, '--rule', 'Use npm', '--because', 'the team chose it', '--role', 'user', '--situation', 'agreed in chat'], ['move', `${file}:${line}`, '--paths', 'src/**']]) {
    test(`nsit ${cmd[0]} ${file}:${line} is refused and changes no file`, () => {
      const dir = project(FILES);
      const r = nsit(dir, ...cmd);
      assert.notEqual(r.code, 0, r.out);
      assert.match(r.out, /not an instruction file/, r.out);
      for (const [rel, text] of Object.entries(FILES)) assert.equal(fs.readFileSync(path.join(dir, rel), 'utf8'), text, rel);
      assert.ok(!fs.existsSync(path.join(dir, '.claude/rules/memory')), 'no scoped rule file written');
    });
  }
}

test('nsit forget on an instruction file line still works', () => {
  const dir = project(FILES);
  const r = nsit(dir, 'forget', 'CLAUDE.md:3', '--why', 'we moved to npm');
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /pnpm test/);
  assert.equal(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'), PKG);
});

test('nsit forget on a nested CLAUDE.md and a .claude/rules file still works', () => {
  const dir = project({ ...FILES, 'web/CLAUDE.md': '# web\n\n- Use Tailwind.\n', '.claude/rules/style.md': '# Style\n\n- Use tabs.\n' });
  assert.equal(nsit(dir, 'forget', 'web/CLAUDE.md:3', '--why', 'dropped').code, 0);
  assert.equal(nsit(dir, 'forget', '.claude/rules/style.md:3', '--why', 'dropped').code, 0);
});
