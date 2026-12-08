// Fail-open: whatever the project, the cache or stdin look like, every hook exits 0, writes nothing to stderr, never
// denies, and finishes inside its hooks.json timeout. Its stdout is either empty or one well-formed hook answer.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const SHIM = path.join(ROOT, 'bin', 'nsit-hook');
const FIX = path.join(__dirname, 'fixtures', 'hooks');
const HOOKS = JSON.parse(fs.readFileSync(path.join(ROOT, 'hooks', 'hooks.json'), 'utf8')).hooks;
const TIMEOUT_S = Object.fromEntries(Object.entries(HOOKS).map(([ev, list]) => [ev, list[0].hooks[0].timeout]));

// One realistic input per event (and per tool for PreToolUse/PostToolUse).
const CASES = [
  ['SessionStart', 'session-start'],
  ['UserPromptSubmit', 'user-prompt-submit'],
  ['PreToolUse', 'pre-bash'],
  ['PreToolUse', 'pre-edit'],
  ['PreToolUse', 'pre-write'],
  ['PreToolUse', 'pre-agent'],
  ['PostToolUse', 'post-bash-subagent'],
  ['PostToolUse', 'post-edit'],
  ['PostToolUse', 'post-write'],
  ['PostToolUseFailure', 'post-failure-bash'],
  ['SubagentStart', 'subagent-start'],
  ['Stop', 'stop'],
];

test('every event in hooks.json has a fail-open case here', () => {
  for (const ev of Object.keys(HOOKS)) assert.ok(CASES.some(([e]) => e === ev), ev);
});

function project(md = '# shop\n\n- Run unit tests with `npm run test:unit`.\n') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-fo-'));
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-fo-data-'));
  if (md !== null) fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  fs.mkdirSync(path.join(dir, 'src', 'ui'), { recursive: true });
  return { dir, data };
}
function input(name, e) {
  const raw = fs.readFileSync(path.join(FIX, name + '.json'), 'utf8').split('/home/user/project').join(e.dir);
  // pre-edit adds a bare rule to CLAUDE.md, which is a deliberate deny; here the Edit is of a source file.
  if (name !== 'pre-edit') return raw;
  const o = JSON.parse(raw);
  o.tool_input = { file_path: path.join(e.dir, 'src', 'ui', 'App.tsx'), old_string: 'a', new_string: 'b', replace_all: false };
  return JSON.stringify(o);
}
function run(ev, stdin, e, extraEnv = {}) {
  const t0 = Date.now();
  const r = spawnSync('sh', [SHIM, ev], {
    input: stdin,
    encoding: 'utf8',
    timeout: TIMEOUT_S[ev] * 1000,
    env: { ...process.env, CLAUDE_PROJECT_DIR: e.dir, CLAUDE_PLUGIN_DATA: e.data, CLAUDE_PLUGIN_ROOT: ROOT, ...extraEnv },
  });
  return { ...r, ms: Date.now() - t0 };
}
// exit 0, no stderr, not killed by the timeout, no deny, stdout empty or one hook answer for this event.
function assertOpen(ev, r, label) {
  const where = `${ev} ${label}`;
  assert.equal(r.error && r.error.code, undefined, `${where}: ${r.error && r.error.code} after ${r.ms} ms`);
  assert.equal(r.signal, null, `${where}: killed (${r.signal}) after ${r.ms} ms`);
  assert.equal(r.status, 0, where);
  assert.equal(r.stderr, '', where);
  const out = r.stdout.trim();
  if (!out) return null;
  let json;
  assert.doesNotThrow(() => (json = JSON.parse(out)), `${where}: stdout is not JSON`);
  const hso = json.hookSpecificOutput;
  if (hso) assert.equal(hso.hookEventName, ev, where);
  assert.notEqual(hso && hso.permissionDecision, 'deny', `${where}: denied`);
  assert.notEqual(json.decision, 'block', `${where}: blocked`);
  return json;
}

test('garbage stdin for every event: exit 0, no output', () => {
  const e = project();
  const garbage = ['', '{not json', '{"session_id":"s","hook_event_name":"SomethingElse"}', '{"session_id":7}', 'null', '[]', '"text"', '42', '{}', '\u0000\u0001ÿ�', '{"tool_input":null,"tool_name":7}', '{"prompt":{"x":1},"cwd":[]}'];
  for (const ev of Object.keys(HOOKS)) {
    for (const g of garbage) {
      const r = run(ev, g, e);
      assertOpen(ev, r, JSON.stringify(g));
      assert.equal(r.stdout.trim(), '', `${ev} ${JSON.stringify(g)}: printed ${r.stdout.slice(0, 120)}`);
    }
  }
});

test('corrupted state.json and journal.jsonl: every event stays open', () => {
  const e = project();
  // Fill the cache the normal way first, so the real file names exist, then corrupt every file in it.
  for (const [ev, name] of CASES) run(ev, input(name, e), e);
  const files = fs.readdirSync(e.data, { recursive: true }).map((f) => path.join(e.data, f)).filter((p) => fs.statSync(p).isFile());
  assert.ok(files.some((p) => p.endsWith('state.json')), 'state.json was created: ' + files.join(' '));
  const sub = path.dirname(files.find((p) => p.endsWith('state.json')));
  for (const [name, body] of [['state.json', '\u0000{"seen":'], ['journal.jsonl', '{"family":\n\u0000garbage\n[1,2]\nnull\n{"family":"npm test","class":7}\n']]) {
    fs.writeFileSync(path.join(sub, name), body);
  }
  for (const p of files) if (!/state\.json$|journal\.jsonl$/.test(p)) fs.writeFileSync(p, '\u0000garbage{');
  for (const [ev, name] of CASES) assertOpen(ev, run(ev, input(name, e), e), 'corrupted cache');
});

test('an unreadable CLAUDE.md: every event stays open', (t) => {
  if (process.getuid && process.getuid() === 0) return t.skip('root reads everything');
  const e = project();
  const md = path.join(e.dir, 'CLAUDE.md');
  fs.chmodSync(md, 0o000);
  try {
    for (const [ev, name] of CASES) assertOpen(ev, run(ev, input(name, e), e), 'unreadable CLAUDE.md');
  } finally {
    fs.chmodSync(md, 0o644);
  }
});

test('a binary file in .claude/rules: every event stays open', () => {
  const e = project();
  const rules = path.join(e.dir, '.claude', 'rules');
  fs.mkdirSync(rules, { recursive: true });
  const bin = Buffer.alloc(64 * 1024);
  for (let i = 0; i < bin.length; i++) bin[i] = (i * 151 + 7) % 256;
  fs.writeFileSync(path.join(rules, 'logo.md'), bin);
  fs.writeFileSync(path.join(rules, 'image.png'), bin);
  for (const [ev, name] of CASES) assertOpen(ev, run(ev, input(name, e), e), 'binary rule file');
});

test('a 10 MB instruction file: every event stays open and finishes inside its hooks.json timeout', () => {
  const lines = ['# shop', ''];
  let size = 0, i = 0;
  while (size < 10 * 1024 * 1024) {
    const l = `- Rule ${i}: keep module ${i % 97} small and use \`npm run task${i % 50}\` in src/area${i % 13}/ for checks.`;
    lines.push(l); size += l.length + 1; i++;
  }
  const big = lines.join('\n') + '\n';
  const e = project(big);
  fs.mkdirSync(path.join(e.dir, '.claude', 'rules'), { recursive: true });
  fs.writeFileSync(path.join(e.dir, '.claude', 'rules', 'big.md'), '---\npaths:\n  - "src/**"\n---\n' + big);
  for (const [ev, name] of CASES) {
    const r = run(ev, input(name, e), e);
    assertOpen(ev, r, `10 MB file (${r.ms} ms, timeout ${TIMEOUT_S[ev]} s)`);
  }
});

test('a cache folder that cannot be created: every event stays open', () => {
  const e = project();
  const file = path.join(e.data, 'not-a-folder');
  fs.writeFileSync(file, 'x');
  const home = path.join(e.data, 'home-is-a-file');
  fs.writeFileSync(home, 'x');
  // CLAUDE_PLUGIN_DATA under a regular file, and HOME a regular file too, so the ~/.cache fallback fails as well.
  for (const extra of [{ CLAUDE_PLUGIN_DATA: path.join(file, 'sub') }, { CLAUDE_PLUGIN_DATA: '', HOME: home }]) {
    for (const [ev, name] of CASES) assertOpen(ev, run(ev, input(name, e), e, extra), JSON.stringify(extra));
  }
});

test('without Node on PATH every event exits 0; only SessionStart says so', (t) => {
  const e = project();
  const noNode = '/usr/bin:/bin';
  if (spawnSync('sh', ['-c', 'command -v node'], { env: { PATH: noNode } }).status === 0) return t.skip('node is in /usr/bin here');
  for (const [ev, name] of CASES) {
    const r = spawnSync('/bin/sh', [SHIM, ev], { input: input(name, e), encoding: 'utf8', env: { PATH: noNode, CLAUDE_PROJECT_DIR: e.dir } });
    assert.equal(r.status, 0, ev);
    assert.equal(r.stderr, '', ev);
    if (ev === 'SessionStart') {
      const o = JSON.parse(r.stdout);
      assert.match(o.systemMessage, /Node\.js/);
      const c = o.hookSpecificOutput.additionalContext;
      assert.match(c, /CLAUDE\.md/);
      assert.match(c, /because/);
      assert.match(c, /edit that line/);
      assert.match(c, /secret/);
    }
    else assert.equal(r.stdout, '', ev);
  }
});

// A fake `node` standing in for one version. Handed lib/entry.js, it answers the way entry.js does on that version:
// below 18, the version's digits and exit 3 (the hook code never runs); otherwise it "runs the hook" (leaves a marker).
// entry.js's own check is tested on its own below (one Node start per hook, session 22).
function fakeNode(version) {
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-fakenode-'));
  const marker = path.join(bin, 'ran');
  const { tooOld } = require('../lib/entry');
  const digits = String(version).replace(/[^0-9.]/g, '');
  const old = tooOld(String(version));
  fs.writeFileSync(path.join(bin, 'node'), `#!/bin/sh\nif [ "$1" = "--version" ]; then echo '${version}'; exit 0; fi\n` +
    (old ? `printf '%s' '${digits}'\nexit 3\n` : `touch '${marker}'\nexit 0\n`));
  fs.chmodSync(path.join(bin, 'node'), 0o755);
  return { PATH: `${bin}:/usr/bin:/bin`, marker };
}

test('Node older than 18 on PATH: hooks stay off, SessionStart names the version found, nothing runs on it', () => {
  const e = project();
  const f = fakeNode('v16.20.2');
  for (const [ev, name] of CASES) {
    const r = spawnSync('/bin/sh', [SHIM, ev], { input: input(name, e), encoding: 'utf8', env: { PATH: f.PATH, CLAUDE_PROJECT_DIR: e.dir } });
    assert.equal(r.status, 0, ev);
    assert.equal(r.stderr, '', ev);
    if (ev === 'SessionStart') {
      const o = JSON.parse(r.stdout);
      assert.match(o.systemMessage, /Node\.js 18 or later/);
      assert.match(o.systemMessage, /v16\.20\.2/);
      const c = o.hookSpecificOutput.additionalContext;
      assert.match(c, /CLAUDE\.md/);
      assert.match(c, /because/);
      assert.match(c, /secret/);
    }
    else assert.equal(r.stdout, '', ev);
  }
  assert.equal(fs.existsSync(f.marker), false, 'the old node must not be run');
});

test('Node 18+ on PATH, or a version the shim cannot read: the hook runs on it (fails open)', () => {
  const e = project();
  for (const v of ['v18.0.0', 'v22.11.0', 'weird']) {
    const f = fakeNode(v);
    const r = spawnSync('/bin/sh', [SHIM, 'SessionStart'], { input: input('session-start', e), encoding: 'utf8', env: { PATH: f.PATH, CLAUDE_PROJECT_DIR: e.dir } });
    assert.equal(r.status, 0, v);
    assert.equal(r.stdout, '', v);
    assert.equal(fs.existsSync(f.marker), true, v);
  }
});

test('entry.js: only versions below 18 are too old; an unreadable one runs (fails open)', () => {
  const { tooOld } = require('../lib/entry');
  for (const v of ['16.20.2', 'v16.20.2', '8.0.0', '17.9.1']) assert.equal(tooOld(v), true, v);
  for (const v of ['18.0.0', 'v22.11.0', '26.1.0', 'weird', '']) assert.equal(tooOld(v), false, v);
});

test('entry.js parses on any Node: plain ES5 (no arrow, let/const, node: prefix, catch without a binding)', () => {
  const src = fs.readFileSync(path.join(ROOT, 'lib', 'entry.js'), 'utf8');
  assert.doesNotMatch(src, /=>|\blet\s|\bconst\s|node:|catch\s*\{|`/);
  assert.doesNotThrow(() => new Function('require', 'module', 'process', src));
});

test('the shim starts Node once per hook (no `node --version` before the hook)', () => {
  const src = fs.readFileSync(SHIM, 'utf8');
  assert.doesNotMatch(src, /node --version/);
  assert.match(src, /lib\/entry\.js/);
});

test('installed under a folder whose package.json says "type": "module": nsit and the hooks still run', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-esm-'));
  fs.writeFileSync(path.join(parent, 'package.json'), JSON.stringify({ name: 'x', type: 'module' }));
  const copy = path.join(parent, 'plugin');
  fs.cpSync(ROOT, copy, { recursive: true, filter: (p) => !p.includes(`${path.sep}test${path.sep}`) && !p.endsWith(`${path.sep}test`) });
  const e = project();
  const lint = spawnSync('node', [path.join(copy, 'bin', 'nsit'), 'lint'], { encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: e.dir } });
  assert.equal(lint.stderr, '', lint.stderr.slice(0, 300));
  assert.equal(lint.status, 0, lint.stdout);
  const r = spawnSync('sh', [path.join(copy, 'bin', 'nsit-hook'), 'SessionStart'], {
    input: input('session-start', e), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: e.dir, CLAUDE_PLUGIN_DATA: e.data, CLAUDE_PLUGIN_ROOT: copy },
  });
  assert.match(r.stdout, /nsit similar/, 'SessionStart answered');
});
