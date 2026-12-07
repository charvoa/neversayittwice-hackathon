// Session 22 (roadmap item 5): Claude Code replaces a hook text over 10,000 characters with a file path and a
// 2,000-character preview it does not ask Claude to read. Every text the plugin returns stays at or under 9,500.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run, fit, MAX_TEXT } = require('../lib/hook');

const texts = (o) => [o && o.systemMessage, o && o.reason, o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext,
  o && o.hookSpecificOutput && o.hookSpecificOutput.permissionDecisionReason].filter((x) => typeof x === 'string');

test('fit: short text unchanged; long text cut at a line break, under the cap, with a note saying what was cut', () => {
  assert.equal(fit('a\nb', 100), 'a\nb');
  const long = Array.from({ length: 400 }, (_, i) => `- line ${i} ` + 'x'.repeat(40)).join('\n');
  const cut = fit(long, 9500);
  assert.ok(cut.length <= 9500, String(cut.length));
  assert.match(cut, /more lines? cut/);
  assert.match(cut, /nsit lint/);
  const body = cut.slice(0, cut.lastIndexOf('\n\n'));
  for (const l of body.split('\n')) assert.ok(long.includes(l), 'no line is cut in the middle: ' + l.slice(0, 40));
  assert.equal(MAX_TEXT, 9500);
});

test('SessionStart with 25 long kept lines and 100 folder rules that all ended: under 9,500 characters, 10 listed, the rest counted', () => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-cap-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-cap-data-'));
  const rows = Array.from({ length: 25 }, (_, i) => {
    const id = 'ca' + String(i).padStart(4, '0');
    return `- Hold change request ${i} for the ${['billing', 'search', 'checkout', 'catalogue', 'accounts'][i % 5]} service until the vendor window number ${i} closes ` +
      `and the on-call rota ${i} signs it off, because vendor ${i} freezes its API during the window and rota ${i} carries the pager. ` +
      `(user, 2025-11-0${(i % 9) + 1}, while planning window ${i}; applies to the whole project) <!-- m:${id} ends:date_after=2026-01-0${(i % 9) + 1} -->`;
  });
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# app\n\n## Project memory\n\n${rows.join('\n')}\n`);
  const scoped = Array.from({ length: 100 }, (_, i) => `- Folder rule ${i} for the api: keep handler ${i} behind flag ${i}, because the flag ${i} rollout is not finished. ` +
    `(user, 2025-11-01, during rollout ${i}; applies to src/api/**) <!-- m:cb${String(i).padStart(4, '0')} ends:date_after=2026-01-01 -->`);
  fs.mkdirSync(path.join(dir, '.claude/rules/memory'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude/rules/memory/src-api.md'), '---\npaths:\n  - "src/api/**"\n---\n\n' + scoped.join('\n') + '\n');
  const out = run('SessionStart', JSON.stringify({ session_id: 's-cap', hook_event_name: 'SessionStart', source: 'startup', cwd: dir }));
  process.env.CLAUDE_PROJECT_DIR = '';
  const all = texts(out);
  assert.ok(all.length, 'SessionStart said something');
  for (const t of all) assert.ok(t.length <= 9500, `${t.length} characters`);
  const ctx = out.hookSpecificOutput.additionalContext;
  assert.match(ctx, /125 kept rules ended, so the plugin removed them/);
  assert.equal((ctx.match(/^- "Hold change request|^- "Folder rule/gm) || []).length, 10, 'ten ended rules listed');
  assert.match(ctx, /and 115 more, listed in \.claude\/memory\/HISTORY\.md/);
  const f = path.join(dir, '.claude/rules/memory/src-api.md');
  assert.equal(fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes('m:cb'), false, 'all folder rules retired');
});
