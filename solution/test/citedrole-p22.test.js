// Session 22, holdout3 H3-02 Haiku #3: "décidée hier avec la lead backend" was kept with --role user, because the
// decision ask spells `--role user`. When the decision names a role, the ask now spells that role:
// --role 'user, citing the <role>'. A role only, never a name (names are refused by nsit, session 21).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../lib/hook');
const capture = require('../lib/capture');

const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-cr22-')));
fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# shop\n');
process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-cr22-data-'));
const prompt = (p) => {
  process.env.CLAUDE_PROJECT_DIR = dir;
  try { const o = run('UserPromptSubmit', JSON.stringify({ session_id: 's' + Math.random(), hook_event_name: 'UserPromptSubmit', cwd: dir, prompt: p })); return (o && o.hookSpecificOutput && o.hookSpecificOutput.additionalContext) || ''; } finally { delete process.env.CLAUDE_PROJECT_DIR; }
};

test('the role a decision cites', () => {
  assert.equal(capture.citedRole('Petite chose décidée hier avec la lead backend : à partir de maintenant, tous les emails passent par Oban'), 'lead backend');
  assert.equal(capture.citedRole('we agreed with our tech lead to drop moment.js'), 'tech lead');
  assert.equal(capture.citedRole("Rule from our DBA, agreed in today's ops review"), 'DBA');
  assert.equal(capture.citedRole('The engineering manager decided we ship on Thursdays'), 'engineering manager');
  assert.equal(capture.citedRole('From now on we use pnpm, the lockfile is pnpm-lock.yaml'), null);
  assert.equal(capture.citedRole('Make the lead paragraph bold'), null, 'not a person');
});

test('a decision citing a role asks for that role; one citing none keeps --role user', () => {
  const c = prompt("Quick one: add a `locale` field. Et pour info, on a tranché hier avec la lead backend : les emails transactionnels, c'est toujours via un job Oban, because the SMTP can hang for 30 seconds.");
  assert.match(c, /--role 'user, citing the lead backend'/);
  const d = prompt('From now on, always use pnpm for installs, because the lockfile is pnpm-lock.yaml.');
  assert.doesNotMatch(d, /citing the/);
});
