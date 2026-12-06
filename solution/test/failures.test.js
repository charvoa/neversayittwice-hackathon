// J4: learning from failure. Families and classes only, the success-after-failure pairing, the journal.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const F = require('../lib/failures');
const state = require('../lib/state');

function tmp() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-fail-'));
  process.env.CLAUDE_PLUGIN_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-data-'));
  return dir;
}

test('family keeps the program and a known subcommand, never arguments or values', () => {
  assert.equal(F.family('npm test'), 'npm test');
  assert.equal(F.family('npm run test:unit 2>&1 | tail -20'), 'npm run test:unit');
  assert.equal(F.family('FOO=1 env BAR=2 pnpm test --reporter dot'), 'pnpm test');
  assert.equal(F.family('npx prisma migrate reset --force'), 'npx prisma');
  assert.equal(F.family('git push origin feature/secret-branch'), 'git push');
  assert.equal(F.family('cd app && yarn build'), 'yarn build');
  assert.equal(F.family('curl -H "Authorization: Bearer abc.def" https://api.example.com/x'), 'curl');
  assert.equal(F.family('/usr/local/bin/python3 -m pytest -k name'), 'python3 -m pytest', 'the module is the job; -k name is not kept');
  assert.equal(F.family('sh -c "npm test"'), 'npm test');
  assert.equal(F.family(''), null);
  assert.equal(F.family('$(echo x)'), null);
});

test('purpose groups commands that do the same job', () => {
  for (const c of ['npm test', 'pnpm test', 'pnpm run test', 'yarn test:unit', 'npm run test:unit', 'node --test test/', 'npx vitest run', 'pytest -q', 'go test ./...', 'cargo test']) {
    assert.equal(F.purpose(c), 'test', c);
  }
  assert.equal(F.purpose('pnpm build'), 'build');
  assert.equal(F.purpose('npx tsc --noEmit'), 'typecheck');
  assert.equal(F.purpose('npm install'), 'install');
  assert.equal(F.purpose('ls -la'), null);
});

test('errorClass maps output to a fixed class and never returns the text', () => {
  const pw = 'hunter2-' + 'blue';
  const cases = [
    ['Exit code 1\n\nError: this project uses pnpm. npm is not supported here (lockfile mismatch).', 'wrong package manager'],
    ['Exit code 127\nbash: foo: command not found', 'command not found'],
    ["Exit code 1\nError: Cannot find module 'date-fns'", 'missing dependency'],
    ['Exit code 1\nnpm ERR! Missing script: "test:unit"', 'missing script'],
    ['Exit code 1\n# tests 3\n# pass 2\n# fail 1', 'test failure'],
    ['Exit code 2\nsrc/a.ts(3,1): error TS2322: Type', 'type error'],
    ['Exit code 6\ncurl: (6) Could not resolve host: x', 'network'],
    ['Exit code 1\nEACCES: permission denied, open', 'permission denied'],
    [`Exit code 1\nlogin failed for password ${pw}`, 'exit 1'],
  ];
  for (const [text, cls] of cases) {
    const c = F.errorClass(text);
    assert.equal(c, cls, text);
    assert.ok(!c.includes(pw));
  }
  assert.ok(F.CLASSES.includes('wrong package manager'));
});

test('a piped command that failed is recognised from its output; a plain success is not', () => {
  assert.equal(F.outputFailure('npm test 2>&1 | tail', { stdout: 'npm ERR! code ELIFECYCLE\nError: this project uses pnpm', stderr: '' }), 'wrong package manager');
  assert.equal(F.outputFailure('pnpm test | tail', { stdout: '# tests 2\n# pass 2\n# fail 0', stderr: '' }), null);
  assert.equal(F.outputFailure('grep -rn Error: src', { stdout: 'src/a.ts:1: Error: x', stderr: '' }), null, 'not a runner');
});

test('a failure then a success for the same job asks Claude to keep a lesson with a matcher on the failing form', () => {
  const dir = tmp();
  const st = {};
  assert.equal(F.noteFailure(dir, st, { command: 'npm test', error: 'Exit code 1\nError: this project uses pnpm. npm is not supported', session: 's1' }), null);
  assert.equal(F.noteSuccess(dir, st, { command: 'ls test', session: 's1' }), null, 'another job');
  const text = F.noteSuccess(dir, st, { command: 'pnpm test 2>&1 | tail -5', session: 's1' });
  assert.match(text, /`npm test`/);
  assert.match(text, /`pnpm test`/);
  assert.match(text, /wrong package manager/);
  assert.match(text, /--blocks 'npm test'/);
  assert.match(text, /nsit remember/);
  assert.match(text, /--role 'Claude, after a failed command'/, 'the person did not say it');
  assert.doesNotMatch(text, /"[^"]*`/, 'no backticks inside double quotes');
  assert.equal(F.noteSuccess(dir, st, { command: 'pnpm test', session: 's1' }), null, 'once per failure');
});

test('the same failing family in two sessions proposes a CLAUDE.md line, once', () => {
  const dir = tmp();
  const st = {};
  assert.equal(F.noteFailure(dir, st, { command: 'make deploy', error: 'Exit code 2\nmake: *** No rule', session: 'a' }), null);
  assert.equal(F.noteFailure(dir, st, { command: 'make deploy', error: 'Exit code 2\nmake: *** No rule', session: 'a' }), null, 'same session');
  const t = F.noteFailure(dir, st, { command: 'make deploy', error: 'Exit code 2', session: 'b' });
  assert.match(t, /2 sessions/);
  assert.match(t, /CLAUDE\.md/);
  assert.equal(F.noteFailure(dir, st, { command: 'make deploy', error: 'Exit code 2', session: 'c' }), null, 'proposed once');
});

test('no lesson is asked for when a kept line already guards the failing form', () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# x\n\n- Run the tests with `pnpm test`, not `npm test`, because npm is refused here. (user, 2026-12-04, while running tests; applies to the whole project) <!-- m:abc123 bash:npm+test -->\n');
  const st = {};
  F.noteFailure(dir, st, { command: 'npm test', error: 'Exit code 1\nthis project uses pnpm', session: 's' });
  assert.equal(F.noteSuccess(dir, st, { command: 'pnpm test', session: 's' }), null);
});

test('the journal holds families and classes only, and is capped and rotated', () => {
  const dir = tmp();
  const st = {};
  const tok = 'ghp_' + 'A'.repeat(36);
  for (let i = 0; i < 260; i++) F.noteFailure(dir, st, { command: `curl -H "Authorization: Bearer ${tok}" https://x.example/${i}`, error: `Exit code 22\n401 Unauthorized ${tok}`, session: 's' + (i % 3) });
  const d = path.dirname(state.fileFor(dir));
  const files = fs.readdirSync(d);
  const all = files.map((f) => fs.readFileSync(path.join(d, f), 'utf8')).join('\n');
  assert.ok(!all.includes(tok), 'no token');
  assert.ok(!all.includes('Authorization'), 'no raw command');
  assert.ok(!all.includes('example'), 'no url');
  assert.ok(!/401 Unauthorized/.test(all), 'no raw error');
  const lines = fs.readFileSync(path.join(d, 'journal.jsonl'), 'utf8').trim().split('\n');
  assert.ok(lines.length <= 200, `${lines.length} lines`);
  assert.ok(files.includes('journal.1.jsonl'), 'rotated');
  assert.deepEqual(Object.keys(JSON.parse(lines[0])).sort(), ['at', 'class', 'family', 'purpose', 'session']);
});

test('a piped failure keeps the class seen in its output', () => {
  const dir = tmp();
  process.env.CLAUDE_PROJECT_DIR = dir;
  const { run } = require('../lib/hook');
  try {
    run('PostToolUse', JSON.stringify({ session_id: 's', cwd: dir, tool_name: 'Bash', tool_input: { command: 'npm test 2>&1 | tail -5' }, tool_response: { stdout: 'npm ERR! code 1\nError: this project uses pnpm. npm is not supported here', stderr: '' } }));
    const out = run('PostToolUse', JSON.stringify({ session_id: 's', cwd: dir, tool_name: 'Bash', tool_input: { command: 'pnpm test' }, tool_response: { stdout: '# pass 2', stderr: '' } }));
    assert.match(out.hookSpecificOutput.additionalContext, /\(wrong package manager\)/);
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
});

test('the family is the command doing the job, not what is read before it', () => {
  assert.equal(F.family('cat package.json; ls; npm test 2>&1 | tail -30'), 'npm test');
  // Read-only look-ups have no family (fresh-eyes F6; these two expected 'git status' and 'cat' before).
  assert.equal(F.family('ls && git status'), null);
  assert.equal(F.family('cat a.txt | grep x'), null);
  assert.equal(F.family('ls && git commit -m x'), 'git commit');
});

test('a lesson kept without a matcher on the failing form gets one reminder to add it', () => {
  const dir = tmp();
  process.env.CLAUDE_PROJECT_DIR = dir;
  const { run } = require('../lib/hook');
  const post = (command, stdout = 'ok') => run('PostToolUse', JSON.stringify({ session_id: 's', cwd: dir, tool_name: 'Bash', tool_input: { command }, tool_response: { stdout, stderr: '' } }));
  try {
    run('PostToolUseFailure', JSON.stringify({ session_id: 's', cwd: dir, tool_name: 'Bash', tool_input: { command: 'npm test' }, error: 'Exit code 1\nthis project uses pnpm' }));
    post('pnpm test');
    fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# x\n\n- Use pnpm for the tests, because npm is refused. (user, 2026-12-04, tests; applies to the whole project) <!-- m:abc123 -->\n');
    const r = post('nsit remember --rule "Use pnpm for the tests" --because x --situation y', 'kept m:abc123');
    assert.match(r.hookSpecificOutput.additionalContext, /--blocks 'npm test'/);
    assert.equal(post('nsit edit m:abc123 --rule x --because y --situation z', 'edited'), null, 'once');
  } finally { delete process.env.CLAUDE_PROJECT_DIR; }
});
