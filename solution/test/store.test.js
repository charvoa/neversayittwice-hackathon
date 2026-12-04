const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const store = require('../lib/store');
const git = require('../lib/git');

function project(files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-store-'));
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
  return dir;
}
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
const L = (id, rule = 'Use Zod') => `- ${rule}, because it is typed. (user, 2026-12-04, said in chat; applies to the whole project) <!-- m:${id} -->`;

test('lists every instruction file but not HISTORY.md, node_modules or .git', () => {
  const dir = project({
    'CLAUDE.md': '# x\n', 'src/ui/CLAUDE.md': '- ui\n', '.claude/rules/a/b.md': '- r\n',
    '.claude/memory/HISTORY.md': '- old\n', '.claude/memory/task.md': '- t\n', 'node_modules/p/CLAUDE.md': '- no\n',
  });
  assert.deepEqual(store.instructionFiles(dir).sort(), ['.claude/memory/task.md', '.claude/rules/a/b.md', 'CLAUDE.md', 'src/ui/CLAUDE.md']);
});

test('entries are the rule lines with file and line number, not headings or frontmatter', () => {
  const dir = project({ 'CLAUDE.md': '# plantshop\n\n- Run tests with `npm run test:unit`.\nSome prose line.\n```\n- in code\n```\n', '.claude/rules/memory/api.md': '---\npaths:\n  - "src/api/**"\n---\n# api\n\n' + L('a1b2c3') + '\n' });
  const e = store.entries(dir);
  assert.deepEqual(e.map((x) => [x.file, x.line]), [['.claude/rules/memory/api.md', 7], ['CLAUDE.md', 3], ['CLAUDE.md', 4]]);
  assert.equal(e[0].id, 'a1b2c3');
  assert.deepEqual(e[0].paths, ['src/api/**']);
});

test('adds a project-wide line under "## Project memory", creating CLAUDE.md when missing', () => {
  const dir = project();
  const r = store.addProjectLine(dir, L('a1b2c3'));
  assert.equal(r.file, 'CLAUDE.md');
  assert.match(read(dir, 'CLAUDE.md'), /## Project memory\n\n- Use Zod.*m:a1b2c3/);
  store.addProjectLine(dir, L('d4e5f6', 'Use pnpm'));
  const text = read(dir, 'CLAUDE.md');
  assert.equal(text.match(/## Project memory/g).length, 1);
  assert.ok(text.indexOf('m:a1b2c3') < text.indexOf('m:d4e5f6'));
});

test('keeps existing CLAUDE.md content and appends the section at the end', () => {
  const dir = project({ 'CLAUDE.md': '# plantshop\n\n- Prices are in pence.\n' });
  store.addProjectLine(dir, L('a1b2c3'));
  assert.match(read(dir, 'CLAUDE.md'), /^# plantshop\n\n- Prices are in pence\.\n\n## Project memory\n\n- Use Zod/);
});

test('refuses to grow the section past its cap', () => {
  const dir = project();
  for (let i = 0; i < store.CAP; i++) store.addProjectLine(dir, L('a0000' + i.toString(16)));
  assert.throws(() => store.addProjectLine(dir, L('ffffff')), /cap/i);
});

test('adds a folder-scoped line to a paths: rule file, one file per scope', () => {
  const dir = project();
  const r = store.addScopedLine(dir, ['src/api/**'], L('a1b2c3'));
  assert.equal(r.file, '.claude/rules/memory/src-api.md');
  assert.match(read(dir, r.file), /^---\npaths:\n  - "src\/api\/\*\*"\n---\n/);
  store.addScopedLine(dir, ['src/api/**'], L('b1b2c3', 'Return 422 on bad input'));
  assert.equal(read(dir, r.file).match(/^- /gm).length, 2);
});

test('replaces a plain line in place by file:line and records the old one in HISTORY.md', () => {
  const dir = project({ 'CLAUDE.md': '# plantshop\n\n- Run unit tests with `npm run test:unit`.\n- Prices are in pence.\n' });
  const r = store.replace(dir, 'CLAUDE.md:3', L('a1b2c3', 'Use pnpm, not npm'), { why: 'the user switched to pnpm', date: '2026-12-04' });
  assert.equal(r.file, 'CLAUDE.md');
  const md = read(dir, 'CLAUDE.md');
  assert.match(md, /^# plantshop\n\n- Use pnpm, not npm.*m:a1b2c3 -->\n- Prices are in pence\.\n$/);
  const hist = read(dir, '.claude/memory/HISTORY.md');
  assert.match(hist, /2026-12-04.*replaced.*CLAUDE\.md.*npm run test:unit.*m:a1b2c3.*the user switched to pnpm/);
});

test('replaces by id wherever the line lives', () => {
  const dir = project({ '.claude/rules/memory/api.md': '---\npaths:\n  - "src/api/**"\n---\n\n' + L('a1b2c3') + '\n' });
  store.replace(dir, 'm:a1b2c3', L('a1b2c3', 'Use Valibot'), { why: 'smaller bundle', date: '2026-12-04' });
  assert.match(read(dir, '.claude/rules/memory/api.md'), /Use Valibot/);
});

test('forget removes the line and records why', () => {
  const dir = project({ 'CLAUDE.md': '# x\n\n## Project memory\n\n' + L('a1b2c3') + '\n' });
  store.forget(dir, 'm:a1b2c3', { why: 'the branch was merged', date: '2026-12-04' });
  assert.doesNotMatch(read(dir, 'CLAUDE.md'), /a1b2c3/);
  assert.match(read(dir, '.claude/memory/HISTORY.md'), /ended.*Use Zod.*the branch was merged/);
});

test('an unknown ref throws a clear error', () => {
  const dir = project({ 'CLAUDE.md': '# x\n' });
  assert.throws(() => store.replace(dir, 'm:zzzzzz', L('a1b2c3'), { why: 'x' }), /no line/i);
  assert.throws(() => store.replace(dir, 'CLAUDE.md:1', L('a1b2c3'), { why: 'x' }), /not a rule line/i);
});

test('git.headSha gives a short sha in a repo and null without git', () => {
  const dir = project({ 'a.txt': 'x' });
  assert.equal(git.headSha(dir), null);
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t.invalid' };
  execFileSync('git', ['init', '-q'], { cwd: dir, env });
  execFileSync('git', ['add', '-A'], { cwd: dir, env });
  execFileSync('git', ['-c', 'commit.gpgsign=false', 'commit', '-qm', 'x'], { cwd: dir, env });
  assert.match(git.headSha(dir), /^[0-9a-f]{7,}$/);
});

test('analysis skips an instruction file over 512 KB or holding binary, and writes still keep it whole', () => {
  const os = require('node:os');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-big-'));
  const big = '# big\n' + '- Use the shared logger in src/lib for every module.\n'.repeat(12000);
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), big);
  fs.mkdirSync(path.join(dir, '.claude', 'rules'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude', 'rules', 'bin.md'), Buffer.from([0x2d, 0x20, 0x00, 0xff, 0x0a]));
  assert.deepEqual(store.fileEntries(dir, 'CLAUDE.md'), []);
  assert.deepEqual(store.fileEntries(dir, '.claude/rules/bin.md'), []);
  store.addProjectLine(dir, '- Keep prices in pence, because rounding. (user, 2026-12-04, said while pricing; applies to the whole project) <!-- m:abc123 -->');
  const after = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
  assert.ok(after.startsWith(big.trimEnd()), 'the big file was kept whole');
  assert.match(after, /m:abc123/);
});
