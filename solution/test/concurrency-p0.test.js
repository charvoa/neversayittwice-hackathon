// Audit E-1/E-2/E-3: parallel writers (Claude's parallel Bash calls, a hook sweep next to `nsit forget`) never lose a
// kept line, never empty or tear an instruction file, and never remove the wrong line. Seeded, fanned out as processes.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const STORE = path.join(__dirname, '..', 'lib', 'store.js');
const BIN = path.join(__dirname, '..', 'bin', 'nsit');
const SEED = Number(process.env.NSIT_SEED || 20261205);
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rnd = mulberry32(SEED);

const HUMAN = '# shop\n\nWritten by the team: keep this paragraph.\n\n- Use pnpm for every install.\n';
const kept = (id, word) => `- Keep ${word} as the ${word} owner, because it was decided. (user, 2026-12-05, in chat; applies to the whole project) <!-- m:${id} -->`;
function project(md) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-conc-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), md);
  return dir;
}
function proc(args, env, delay) {
  return new Promise((resolve) => setTimeout(() => {
    const p = spawn(process.execPath, args, { env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
    p.on('close', (code) => resolve({ code, out }));
  }, delay));
}

test(`20 parallel addProjectLine calls keep all 20 lines (seed ${SEED})`, async () => {
  for (let trial = 0; trial < 3; trial++) {
    const dir = project(HUMAN);
    const jobs = [];
    for (let i = 0; i < 20; i++) {
      const line = kept(('a' + trial + i.toString(36) + 'x').padEnd(6, '0').slice(0, 6), `w${trial}n${i}`);
      jobs.push(proc(['-e', `require(${JSON.stringify(STORE)}).addProjectLine(${JSON.stringify(dir)}, ${JSON.stringify(line)})`], {}, Math.floor(rnd() * 20)));
    }
    const rs = await Promise.all(jobs);
    for (const r of rs) assert.equal(r.code, 0, r.out);
    const text = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
    for (let i = 0; i < 20; i++) assert.ok(text.includes(`w${trial}n${i} `), `trial ${trial}: line ${i} lost (seed ${SEED})`);
    assert.ok(text.startsWith(HUMAN.trimEnd()), 'human text kept');
    assert.equal((text.match(/## Project memory/g) || []).length, 1);
  }
});

test(`two parallel nsit forget of one id: the human text and the other kept line survive (30 trials, seed ${SEED})`, async () => {
  for (let trial = 0; trial < 30; trial++) {
    const md = `${HUMAN}\n## Project memory\n\n${kept('aaa111', 'alpha')}\n${kept('bbb222', 'beta')}\n`;
    const dir = project(md);
    const env = { CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-05' };
    const rs = await Promise.all([0, 1].map(() => proc([BIN, 'forget', 'm:aaa111', '--why', 'replaced by a newer decision'], env, Math.floor(rnd() * 15))));
    assert.ok(rs.some((r) => r.code === 0), rs.map((r) => r.out).join('\n'));
    const text = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
    assert.ok(text.startsWith(HUMAN.trimEnd()), `trial ${trial}: human text lost (seed ${SEED})`);
    assert.ok(text.includes('m:bbb222'), `trial ${trial}: the other kept line was removed (seed ${SEED})`);
    assert.ok(!text.includes('m:aaa111'), `trial ${trial}: the line was not forgotten`);
    const hist = fs.readFileSync(path.join(dir, '.claude/memory/HISTORY.md'), 'utf8');
    assert.equal((hist.match(/ended in CLAUDE\.md/g) || []).length, 1, `trial ${trial}: one history row`);
  }
});

test('a write leaves no lock and no temp file behind, and the lock is git-ignored', () => {
  const dir = project(HUMAN);
  require(STORE).addProjectLine(dir, kept('ccc333', 'gamma'));
  const mem = path.join(dir, '.claude/memory');
  assert.ok(!fs.existsSync(path.join(mem, '.lock')));
  assert.deepEqual(fs.readdirSync(dir).filter((f) => /\.tmp$/.test(f)), []);
  assert.match(fs.readFileSync(path.join(mem, '.gitignore'), 'utf8'), /^\.lock$/m);
});

test('a stale lock (dead pid) does not block a write', () => {
  const dir = project(HUMAN);
  fs.mkdirSync(path.join(dir, '.claude/memory'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude/memory/.lock'), JSON.stringify({ pid: 999999, at: Date.now() }));
  const t0 = Date.now();
  require(STORE).addProjectLine(dir, kept('ddd444', 'delta'));
  assert.ok(Date.now() - t0 < 1000);
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /m:ddd444/);
});

test('a write through a symlinked CLAUDE.md keeps the symlink', () => {
  const dir = project('');
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), HUMAN);
  fs.unlinkSync(path.join(dir, 'CLAUDE.md'));
  fs.symlinkSync('AGENTS.md', path.join(dir, 'CLAUDE.md'));
  require(STORE).addProjectLine(dir, kept('eee555', 'epsilon'));
  assert.ok(fs.lstatSync(path.join(dir, 'CLAUDE.md')).isSymbolicLink());
  assert.match(fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8'), /m:eee555/);
});

test('E-3: setLine refuses a line that moved since it was found', () => {
  const S = require(STORE);
  const dir = project(`${HUMAN}\n## Project memory\n\n${kept('fff666', 'zeta')}\n`);
  const e = S.find(dir, 'm:fff666');
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `# moved\n\n${HUMAN}\n## Project memory\n\n${kept('fff666', 'zeta')}\n`);
  assert.throws(() => S.setLine(dir, e, null), /changed/);
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /m:fff666/);
});
