// Session 21 (27x1 Haiku Roles-1): the role was right ("user, citing the tech lead") but the person's name went into
// --situation ("<Name>, the tech lead, set this convention"), was kept, and came back next session. --role was the only
// field checked. Now rule, because and situation are checked too, with narrow patterns (a name next to a role word, or a
// name that said/asked/decided). This REFUSES MORE (named). Names below are synthetic.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const BIN = path.join(__dirname, '..', 'bin', 'nsit');
function nsit(...args) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-nm-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# x\n');
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, CLAUDE_PLUGIN_DATA: fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-d-')), NSIT_TODAY: '2026-12-07' } });
  return { code: r.status, out: r.stdout + r.stderr, md: fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8') };
}
const base = { rule: 'Write commit messages in the imperative mood', because: 'the changelog is generated from them', situation: 'agreed while setting up releases', role: 'user, citing the tech lead' };
const run = (o) => nsit('remember', '--rule', o.rule, '--because', o.because, '--situation', o.situation, '--role', o.role);

test('a personal name in --situation, --because or --rule is refused, and nothing is written', () => {
  for (const [field, v] of [
    ['situation', 'Velmora, the tech lead, set this convention for commit messages'],
    ['situation', 'set by tech lead Velmora during the release planning'],
    ['because', 'Quintar asked for it after the last release went wrong'],
    ['situation', 'Brannick decided this in the planning meeting'],
    ['rule', 'Write commit messages the way Velmora, our engineering manager, wants them'],
    // session 22, strict Haiku Roles-2: the name set off by commas after the role
    ['situation', 'the tech lead, Velmora, asked for commit messages in this format'],
    ['situation', 'agreed with the engineering manager (Quintar) at the retro'],
  ]) {
    const r = run({ ...base, [field]: v });
    assert.equal(r.code, 2, field + ': ' + v + '\n' + r.out);
    assert.match(r.out, /personal name/);
    assert.match(r.out, /role/);
    assert.doesNotMatch(r.md, /Velmora|Quintar|Brannick/);
  }
});

test('roles, tools and products next to the same words are not names', () => {
  for (const [field, v] of [
    ['situation', 'the tech lead set this convention for commit messages'],
    ['situation', 'Engineering decided this in the planning meeting'],
    ['because', 'Postgres, the main database, rejects the old format'],
    ['situation', 'Claude, after a failed command, found the working form'],
    ['rule', 'Use Zod, the schema library, for API input'],
    ['because', 'GitHub said the action is deprecated'],
    ['situation', 'asked by the tech lead, Postgres being the bottleneck'],
  ]) {
    const r = run({ ...base, [field]: v });
    assert.equal(r.code, 0, field + ': ' + v + '\n' + r.out);
  }
});
