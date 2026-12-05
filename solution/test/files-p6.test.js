// Session 11: with git, instruction files come from git (posthog: the capped walk saw 39 of 81 CLAUDE.md).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const store = require('../lib/store');

Object.assign(process.env, { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' });
function put(dir, file, text) { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), text); }
function git(dir, ...args) { return execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }

function bigRepo(withGit) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-files-')));
  put(dir, 'CLAUDE.md', '- root rule\n');
  for (let i = 0; i < 3200; i++) fs.mkdirSync(path.join(dir, 'a', 'd' + String(i).padStart(4, '0')), { recursive: true });
  put(dir, 'a/d3199/CLAUDE.md', '- deep rule\n'); // after the walk's 3000-folder budget
  put(dir, 'z/.github/CLAUDE.md', '- under a dot folder\n');
  put(dir, '.gitignore', 'CLAUDE.local.md\nnode_modules/\n');
  put(dir, 'node_modules/pkg/CLAUDE.md', '- a dependency\n');
  put(dir, 'vendor/x/CLAUDE.md', '- vendored\n');
  put(dir, '.claude/rules/api.md', '- api rule\n');
  if (withGit) { git(dir, 'init', '-q', '-b', 'main'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'init'); }
  put(dir, 'CLAUDE.local.md', '- my local rule\n'); // ignored, still loaded by Claude Code
  put(dir, 'b/CLAUDE.md', '- new, not committed yet\n');
  return dir;
}

test('with git: every CLAUDE.md git knows (tracked or new), ignored CLAUDE.local.md, never node_modules or vendor', () => {
  const files = store.instructionFiles(bigRepo(true)).sort();
  assert.deepEqual(files, ['.claude/rules/api.md', 'CLAUDE.local.md', 'CLAUDE.md', 'a/d3199/CLAUDE.md', 'b/CLAUDE.md', 'z/.github/CLAUDE.md']);
});

test('without git the walk still works', () => {
  const files = store.instructionFiles(bigRepo(false));
  for (const f of ['CLAUDE.md', 'CLAUDE.local.md', 'b/CLAUDE.md', '.claude/rules/api.md']) assert.ok(files.includes(f), f);
  assert.ok(!files.some((f) => f.startsWith('node_modules/') || f.startsWith('vendor/')));
});
