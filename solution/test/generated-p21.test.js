// Session 21 (holdout3 H3-08, person's decision 7 Dec): config/locales/en.yml is built from locales/source/en.csv by
// `rake i18n:build`. Claude edited the CSV and rebuilt, nothing failed, so nothing was learned and the next session could
// hand-edit the YAML. New ask: when a generate/build step rewrites tracked files Claude did not edit, after Claude edited
// other files, ask once at Stop to keep "X is built from Y by `cmd`". Once per generator (a decline is remembered),
// never blocks a tool, and skipped when a kept line already names the output.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const post = require('../lib/events/postToolUse');
const stop = require('../lib/events/stop');
const sessionStart = require('../lib/events/sessionStart');
const pre = require('../lib/events/preToolUse');

const YML = 'config/locales/en.yml', CSV = 'locales/source/en.csv';
function repo(extra = {}) {
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-gen-'));
  const files = { 'CLAUDE.md': '# storefront\n\n- Run tests with `bundle exec rake test`.\n', [CSV]: 'key,value\ncart.title,Cart\n', [YML]: 'en:\n  "cart.title": "Cart"\n', ...extra };
  for (const [rel, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), text); }
  const g = (...a) => spawnSync('git', a, { cwd: dir, encoding: 'utf8' });
  g('init', '-q'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 't'); g('config', 'commit.gpgsign', 'false');
  g('add', '-A'); g('commit', '-qm', 'init');
  return dir;
}
const edit = (dir, rel, text) => { fs.writeFileSync(path.join(dir, rel), text); return post({ tool_name: 'Edit', tool_input: { file_path: path.join(dir, rel), old_string: 'x', new_string: 'y' }, session_id: 's1' }, { dir }); };
const bash = (dir, command, out = '') => post({ tool_name: 'Bash', tool_input: { command }, tool_response: { stdout: out, stderr: '', interrupted: false }, session_id: 's1' }, { dir });
const later = () => { const until = Date.now() + 15; while (Date.now() < until) { /* mtime order */ } };
const reason = (r) => (r && r.decision === 'block' ? r.reason : '');

test('a build step rewriting a tracked file Claude did not edit, after Claude edited its source: one ask at Stop', () => {
  const dir = repo();
  sessionStart({ source: 'startup', session_id: 's1' }, { dir });
  edit(dir, CSV, 'key,value\ncart.title,Basket\n');
  later();
  fs.writeFileSync(path.join(dir, YML), 'en:\n  "cart.title": "Basket"\n'); // what the generator does
  bash(dir, 'bundle exec rake i18n:build', 'wrote config/locales/en.yml (1 keys)');
  const r = reason(stop({ session_id: 's1', last_assistant_message: 'Done: the title says Basket and the tests pass.' }, { dir }));
  assert.match(r, /config\/locales\/en\.yml/);
  assert.match(r, /locales\/source\/en\.csv/);
  assert.match(r, /`bundle exec rake i18n:build`/);
  assert.match(r, /nsit remember/);
  assert.match(r, /built from/);
  assert.match(r, /one-off|not a lasting/, 'Claude may decline');
  assert.equal(stop({ session_id: 's1', stop_hook_active: false, last_assistant_message: 'Not a lasting rule.' }, { dir }), null, 'once');
  // Next conversation, same generator again: asked once per generator, never again.
  sessionStart({ source: 'startup', session_id: 's2' }, { dir });
  edit(dir, CSV, 'key,value\ncart.title,Bag\n');
  later();
  fs.writeFileSync(path.join(dir, YML), 'en:\n  "cart.title": "Bag"\n');
  bash(dir, 'bundle exec rake i18n:build');
  assert.equal(stop({ session_id: 's2', last_assistant_message: 'Done.' }, { dir }), null, 'a decline is remembered');
});

test('no ask: Claude edited nothing, the step changed no tracked file, Claude edited the output itself, or not a build step', () => {
  let dir = repo();
  sessionStart({ source: 'startup', session_id: 's1' }, { dir });
  fs.writeFileSync(path.join(dir, YML), 'en:\n  "cart.title": "Basket"\n');
  bash(dir, 'bundle exec rake i18n:build');
  assert.equal(stop({ session_id: 's1', last_assistant_message: 'Done.' }, { dir }), null, 'no edit by Claude first');

  dir = repo({ '.gitignore': 'dist/\n' });
  sessionStart({ source: 'startup', session_id: 's1' }, { dir });
  edit(dir, CSV, 'key,value\ncart.title,Basket\n');
  later();
  fs.mkdirSync(path.join(dir, 'dist'), { recursive: true }); fs.writeFileSync(path.join(dir, 'dist/app.js'), 'x');
  bash(dir, 'npm run build');
  assert.equal(stop({ session_id: 's1', last_assistant_message: 'Done.' }, { dir }), null, 'only untracked/ignored output');

  dir = repo();
  sessionStart({ source: 'startup', session_id: 's1' }, { dir });
  edit(dir, CSV, 'key,value\ncart.title,Basket\n');
  edit(dir, YML, 'en:\n  "cart.title": "Basket"\n');
  later();
  bash(dir, 'bundle exec rake i18n:build');
  assert.equal(stop({ session_id: 's1', last_assistant_message: 'Done.' }, { dir }), null, 'Claude edited the output itself');

  dir = repo();
  sessionStart({ source: 'startup', session_id: 's1' }, { dir });
  edit(dir, CSV, 'key,value\ncart.title,Basket\n');
  later();
  fs.writeFileSync(path.join(dir, YML), 'en:\n  "cart.title": "Basket"\n');
  bash(dir, 'bundle exec rake test', '1 runs, 1 assertions, 0 failures');
  assert.equal(stop({ session_id: 's1', last_assistant_message: 'Done.' }, { dir }), null, 'a test run is not a build step');
});

test('no ask when a kept line already names the output', () => {
  const dir = repo({ 'CLAUDE.md': '# storefront\n\n## Project memory\n\n- Edit locales/source/en.csv and run `rake i18n:build`; config/locales/en.yml is built from it, because the tests compare them. (user, 2026-12-01, setup; applies to the whole project) <!-- m:abc123 -->\n' });
  sessionStart({ source: 'startup', session_id: 's1' }, { dir });
  edit(dir, CSV, 'key,value\ncart.title,Basket\n');
  later();
  fs.writeFileSync(path.join(dir, YML), 'en:\n  "cart.title": "Basket"\n');
  bash(dir, 'bundle exec rake i18n:build');
  assert.equal(stop({ session_id: 's1', last_assistant_message: 'Done.' }, { dir }), null);
});

test('the ask never blocks a tool: the generator and the next edit both go through', () => {
  const dir = repo();
  sessionStart({ source: 'startup', session_id: 's1' }, { dir });
  edit(dir, CSV, 'key,value\ncart.title,Basket\n');
  later();
  fs.writeFileSync(path.join(dir, YML), 'en:\n  "cart.title": "Basket"\n');
  const r = bash(dir, 'bundle exec rake i18n:build');
  assert.ok(!r || !/"decision"\s*:\s*"block"/.test(JSON.stringify(r)));
  const p = pre({ tool_name: 'Edit', tool_input: { file_path: path.join(dir, CSV), old_string: 'Basket', new_string: 'Bag' }, session_id: 's1' }, { dir });
  assert.ok(!p || !/deny|block/.test(JSON.stringify(p)), JSON.stringify(p));
});

// Session 22, holdout3 H3-08 (default model, 2 of 3): Claude edited the CSV with `sed -i` in Bash, chained with the
// build, so no source edit was noted and nothing was asked. Files a Bash command really writes now count as Claude's edits.
test('a Bash `sed -i` edit of the source, chained with the build, gets the same ask at Stop', () => {
  const dir = repo();
  sessionStart({ source: 'startup', session_id: 's1' }, { dir });
  fs.writeFileSync(path.join(dir, CSV), 'key,value\ncart.title,Basket\n'); // what sed -i does
  later();
  fs.writeFileSync(path.join(dir, YML), 'en:\n  "cart.title": "Basket"\n'); // what the generator does
  bash(dir, `sed -i '' 's/^cart.title,Cart$/cart.title,Basket/' ${CSV} && bundle exec rake i18n:build && bundle exec rake test`, 'wrote config/locales/en.yml');
  const r = reason(stop({ session_id: 's1', last_assistant_message: 'Done.' }, { dir }));
  assert.match(r, /config\/locales\/en\.yml/);
  assert.match(r, /locales\/source\/en\.csv/);
  assert.match(r, /built from/);
});

// Session 22, holdout3 H3-08-3: the prompt read as a decision too, so Stop gave the decision block and the generator ask,
// in the else branch, was never shown (the next Stop has stop_hook_active). Both now go in the one block.
test('when Stop blocks for an unkept decision, the generator ask is in the same block', () => {
  const dir = repo();
  sessionStart({ source: 'startup', session_id: 's1' }, { dir });
  require('../lib/events/userPromptSubmit')({ session_id: 's1', prompt: 'From now on the checkout button says "Pay now". Change it.' }, { dir });
  edit(dir, CSV, 'key,value\ncart.title,Basket\n');
  later();
  fs.writeFileSync(path.join(dir, YML), 'en:\n  "cart.title": "Basket"\n');
  bash(dir, 'bundle exec rake i18n:build');
  const r = reason(stop({ session_id: 's1', last_assistant_message: 'Done.' }, { dir }));
  assert.match(r, /built from/, r);
});
