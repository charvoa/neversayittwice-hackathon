// P1 (review of 4 Dec): only a line about writing code in one folder is proposed for a `paths:` file; a workflow line
// (run, start, deploy, a command) must stay in CLAUDE.md, where it loads at the start of every task.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const scope = require('../lib/scope');

function project(md) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-scope1-')));
  for (const d of ['packages/api', 'apps/web', 'src/ui']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}

test('workflow lines about a folder are not proposed for a move', () => {
  const dir = project('# app\n\n- In packages/api, run `pnpm test` before pushing.\n- Start the dev server in apps/web with `pnpm dev`.\n' +
    '- Deploy the packages/api code with the release script after every merge.\n- Build apps/web files before you open a merge request.\n');
  assert.deepEqual(scope.misplaced(dir, 5), []);
});

test('the person\'s own lines are never proposed for a move, even code conventions (decision of 4 Dec)', () => {
  const dir = project('# app\n\n- In src/ui, components return HTML strings, never DOM nodes.\n- In packages/api, validate every request body with Zod.\n');
  assert.deepEqual(scope.misplaced(dir, 5), []);
});

test('a line the plugin kept for one folder is still proposed', () => {
  const kept = '- Validate every request body with Zod, because the UI sends raw form data. (user, 2026-12-04, agreed in chat; applies to packages/api/**) <!-- m:a1b2c3 -->';
  const dir = project('# app\n\n## Project memory\n\n' + kept + '\n');
  assert.deepEqual(scope.misplaced(dir, 5).map((m) => m.glob), ['packages/api/**']);
});
