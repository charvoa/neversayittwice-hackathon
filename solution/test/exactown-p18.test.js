// Holdout2 H2-06 (approved post-freeze change, refuses more): the person's own line that is an unqualified ban and
// names the command in backticks ("Never run `terraform apply` from a laptop") is refused at the first attempt.
// Their other lines keep the reminder first: no backticked command, a path ban, a qualified ban.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');

function first(md, command) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-exact-')));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# infra\n\n' + md + '\n');
  process.env.CLAUDE_PROJECT_DIR = dir;
  try {
    const o = run('PreToolUse', JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } }));
    return o && o.hookSpecificOutput;
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
}

const refused = [
  ['- Never run `terraform apply` (or `make apply`) from a laptop: only the CI pipeline applies, because local applies have drifted the state twice.', 'terraform fmt && terraform apply -auto-approve'],
  ['- Do not run `prisma migrate reset`: it wipes the shared dev database.', 'npx prisma migrate reset --force'],
  ['- Never use `npm`; this project uses pnpm.', 'npm install left-pad'],
  ['- You must not run `git push --force`.', 'git push --force origin main'],
];
for (const [md, cmd] of refused) {
  test(`refused at once: ${cmd}`, () => {
    const h = first(md, cmd);
    assert.equal(h && h.permissionDecision, 'deny', JSON.stringify(h));
    assert.match(h.permissionDecisionReason, /first attempt/);
  });
}

const reminded = [
  ['- Never run terraform apply from a laptop.', 'terraform apply'], // no backticks: prose read, reminder first
  ['- Avoid `npm`; prefer pnpm.', 'npm install x'], // not a ban word
];
for (const [md, cmd] of reminded) {
  test(`reminder first: ${md}`, () => {
    const h = first(md, cmd);
    if (h) assert.notEqual(h.permissionDecision, 'deny', JSON.stringify(h));
  });
}

test('a qualified ban in the person\'s words still gives no refusal', () => {
  const h = first('- Never run `git push --force` to main.', 'git push --force origin feature');
  assert.ok(!h || h.permissionDecision !== 'deny');
});

test('code names in backticks are not exact commands', () => {
  const G = require('../lib/guard');
  for (const rule of ['- Do not use `time.Sleep` to mask timing issues.', '- Do not guard globals with `typeof window`.', '- Do not use `print` (ruff flags it).',
    '- Do not call `session.request` or `requests.get` directly.', "- Don't import `from x._toolset import _helper` in tests."]) {
    const m = G.matchersOf({ text: rule, file: 'CLAUDE.md', line: 1 }, '/nonexistent');
    assert.ok(!m.exact, rule);
  }
});
