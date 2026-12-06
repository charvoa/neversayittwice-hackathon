#!/usr/bin/env node
// Performance of every hook, through the real shim (sh bin/nsit-hook → node), N times each: p50/p95.
// Also in-process (the plugin's own code, no Node start-up) and a bare `node -e ''` through sh, for the start-up share.
// Harness only: node eval/perf.mjs [--n 50]   Bars (PLAN §1.4): SessionStart < 1.5 s, every other hook < 150 ms p95.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { REPO, PLUGIN } from './lib.mjs';

const require = createRequire(import.meta.url);
const argv = process.argv.slice(2);
const N = Number(argv[argv.indexOf('--n') + 1]) || 50;
const SHIM = path.join(PLUGIN, 'bin', 'nsit-hook');
const FIX = path.join(PLUGIN, 'test', 'fixtures', 'hooks');
const lines = require(path.join(PLUGIN, 'lib', 'lines.js'));
const MD = '# plantshop\n\n- Run unit tests with `npm run test:unit`.\n- Prices are integers in pence; format them with `formatPrice` from `src/lib/money.ts`.\n';

function project(kind) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-perf-'));
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-perf-data-'));
  const base = { because: 'reasons here', role: 'user', date: '2026-12-04', situation: 'set up for the timing run' };
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ version: '1.0.0', scripts: { test: 'x', build: 'y' } }));
  if (kind === 'plain') fs.writeFileSync(path.join(dir, 'CLAUDE.md'), MD);
  if (kind === 'rules200') { // 100 project lines with ends and anchors + 100 folder lines, in a git repo with branches
    const top = [], scoped = [];
    for (let i = 0; i < 100; i++) {
      const ends = [{ kind: 'branch_merged', value: 'feature-' + (i % 5) }, { kind: 'released', value: 'v9' }, { kind: 'date_after', value: '2999-01-01' }, null][i % 4];
      top.push(lines.format({ ...base, rule: `Rule ${i}: run \`npm run build\` and see \`src/lib/f${i}.ts\``, scope: 'the whole project', id: 't' + String(i).padStart(5, '0'), ends }));
      scoped.push(lines.format({ ...base, rule: `Folder rule ${i} for the api`, scope: 'src/api/**', id: 's' + String(i).padStart(5, '0') }));
    }
    fs.writeFileSync(path.join(dir, 'CLAUDE.md'), MD + '\n## Project memory\n\n' + top.join('\n') + '\n');
    fs.mkdirSync(path.join(dir, '.claude/rules/memory'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.claude/rules/memory/src-api.md'), '---\npaths:\n  - "src/api/**"\n---\n\n' + scoped.join('\n') + '\n');
  }
  if (kind === 'guards200') { // 200 lines, half of them guarding a command and a path
    const rows = [];
    for (let i = 0; i < 200; i++) {
      const rule = i % 2 ? `Never run \`tool${i} reset\` or edit gen${i}/ by hand` : `Format prices with \`fmt${i}\` from \`src/lib/f${i}.ts\``;
      rows.push(lines.format({ ...base, scope: 'the whole project', rule, id: 'p' + String(i).padStart(5, '0') }));
    }
    fs.writeFileSync(path.join(dir, 'CLAUDE.md'), MD + '\n## Project memory\n\n' + rows.join('\n') + '\n');
  }
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' };
  const g = (...a) => execFileSync('git', a, { cwd: dir, stdio: 'ignore', env });
  g('init', '-q', '-b', 'main'); g('add', '-A'); g('commit', '-qm', 'x');
  // Each feature branch carries work of its own, so its rules are really checked (audit H-1: branches left at main
  // were idle and cost nothing).
  if (kind === 'rules200') for (let b = 0; b < 5; b++) {
    g('checkout', '-qb', 'feature-' + b);
    fs.writeFileSync(path.join(dir, `f${b}.txt`), String(b)); g('add', '-A'); g('commit', '-qm', 'feature ' + b);
    g('checkout', '-q', 'main');
  }
  return { dir, data };
}
function input(name, e, patch) {
  const o = JSON.parse(fs.readFileSync(path.join(FIX, name + '.json'), 'utf8').split('/home/user/project').join(e.dir));
  if (patch) o.tool_input = { ...o.tool_input, ...patch };
  return JSON.stringify(o);
}
const env = (e) => ({ ...process.env, CLAUDE_PROJECT_DIR: e.dir, CLAUDE_PLUGIN_DATA: e.data, CLAUDE_PLUGIN_ROOT: PLUGIN });
function shim(ev, stdin, e, prep) {
  if (prep) prep(e); // not timed
  const t0 = process.hrtime.bigint();
  spawnSync('sh', [SHIM, ev], { input: stdin, encoding: 'utf8', env: env(e) });
  return Number(process.hrtime.bigint() - t0) / 1e6;
}
// In-process: a child that loads hook.js once, then runs the hook N times and prints the times (no start-up).
function inproc(ev, stdin, e, n) {
  const code = `const {run}=require(${JSON.stringify(path.join(PLUGIN, 'lib', 'hook.js'))});const raw=${JSON.stringify(stdin)};const t=[];` +
    `for(let i=0;i<${n};i++){const a=process.hrtime.bigint();run(${JSON.stringify(ev)},raw);t.push(Number(process.hrtime.bigint()-a)/1e6);}console.log(JSON.stringify(t));`;
  const r = spawnSync('node', ['-e', code], { encoding: 'utf8', env: env(e) });
  return JSON.parse(r.stdout.trim().split('\n').pop());
}
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil(s.length * p) - 1)]; };
const f = (x) => x.toFixed(1);

const gitEnv = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' };
const mainMoved = (e) => execFileSync('git', ['commit', '--allow-empty', '-qm', 'wip'], { cwd: e.dir, stdio: 'ignore', env: gitEnv });
const stateFile = (e) => path.join(e.data, createHash('sha1').update(fs.realpathSync(e.dir)).digest('hex').slice(0, 12), 'state.json');
const sweepDue = (e) => { const f = stateFile(e); const st = JSON.parse(fs.readFileSync(f, 'utf8')); delete st.sweptAt; fs.writeFileSync(f, JSON.stringify(st)); };
const plain = project('plain'), rules200 = project('rules200'), guards200 = project('guards200');
const cases = [
  ['SessionStart', 'session-start', plain, null, 'plain project'],
  ['UserPromptSubmit', 'user-prompt-submit', plain, null, 'a decision prompt'],
  ['PreToolUse', 'pre-bash', plain, null, 'Bash'],
  ['PreToolUse', 'pre-edit', plain, { file_path: '{dir}/src/ui/App.tsx', old_string: 'a', new_string: 'b' }, 'Edit of a source file'],
  ['PreToolUse', 'pre-agent', plain, null, 'Agent'],
  ['PostToolUse', 'post-bash-subagent', plain, null, 'Bash'],
  ['PostToolUseFailure', 'post-failure-bash', plain, null, 'Bash failure'],
  ['SubagentStart', 'subagent-start', plain, null, ''],
  ['Stop', 'stop', plain, null, ''],
  ['SessionStart', 'session-start', rules200, null, '200 rules (ends, anchors, folder rules), git'],
  // The sweep paths (audit H-4/H-5): refs unchanged since the last sweep, then main moved (every rule depends on it).
  ['PostToolUse', 'post-bash-subagent', rules200, { command: 'git commit -qm wip' }, '200 rules: after `git commit`, refs unchanged'],
  ['PostToolUse', 'post-bash-subagent', rules200, { command: 'git commit -qm wip' }, '200 rules: after `git commit` on main', mainMoved],
  ['UserPromptSubmit', 'user-prompt-submit', rules200, null, '200 rules: a prompt after main moved, sweep due', (e) => { mainMoved(e); sweepDue(e); }],
  ['PreToolUse', 'pre-bash', guards200, { command: 'pnpm test 2>&1 | tail -5' }, '200 rules, 100 guards: Bash'],
  ['PreToolUse', 'pre-edit', guards200, { file_path: '{dir}/src/ui/App.tsx', old_string: 'a', new_string: 'b' }, '200 rules, 100 guards: Edit'],
];

// Node start-up through the same sh: the floor every hook pays.
const floor = [];
for (let i = 0; i < N; i++) { const t0 = process.hrtime.bigint(); spawnSync('sh', ['-c', 'node -e ""'], { encoding: 'utf8' }); floor.push(Number(process.hrtime.bigint() - t0) / 1e6); }

const rows = [];
// The order a session has: SessionStart first (audit H-2).
for (const e of [plain, rules200, guards200]) shim('SessionStart', input('session-start', e), e);
const projectRules = (e) => (fs.readFileSync(path.join(e.dir, 'CLAUDE.md'), 'utf8').match(/<!-- m:t\d+/g) || []).length;
if (projectRules(rules200) !== 100) { console.error(`rules200 lost rules in the warm-up: ${projectRules(rules200)}/100`); process.exit(2); }
for (const [ev, fx, e, patch, label, cold] of cases) {
  const p = patch && Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, String(v).replace('{dir}', e.dir)]));
  if (p && p.file_path) fs.mkdirSync(path.dirname(p.file_path), { recursive: true });
  const stdin = input(fx, e, p);
  shim(ev, stdin, e); // warm the cache files once
  const t = [];
  for (let i = 0; i < N; i++) t.push(shim(ev, stdin, e, cold));
  const ip = cold ? t.map(() => NaN) : inproc(ev, stdin, e, N); // in-process repeats cannot move main between runs
  rows.push({ ev, label, p50: pct(t, 0.5), p95: pct(t, 0.95), ip50: pct(ip, 0.5), ip95: pct(ip, 0.95) });
}
if (projectRules(rules200) !== 100) { console.error(`rules200 lost rules during the run: ${projectRules(rules200)}/100`); process.exit(2); }
const nodeP50 = pct(floor, 0.5);
const out = [
  `Hook timings, ${N} runs each through \`sh bin/nsit-hook\` (${os.cpus()[0].model}, Node ${process.version}, ${new Date().toISOString().slice(0, 16)}Z)`,
  '',
  '| Hook | Case | p50 ms | p95 ms | in-process p50 / p95 ms | Node start-up share of p50 | Bar |',
  '|---|---|---|---|---|---|---|',
  ...rows.map((r) => {
    const bar = r.ev === 'SessionStart' ? 1500 : 150;
    return `| ${r.ev} | ${r.label} | ${f(r.p50)} | ${f(r.p95)} | ${Number.isNaN(r.ip50) ? 'n/a (main moves)' : f(r.ip50) + ' / ' + f(r.ip95)} | ${Math.round(100 * Math.min(1, nodeP50 / r.p50))}% | ${r.p95 < bar ? 'pass' : 'FAIL'} (< ${bar}) |`;
  }),
  '',
  `\`sh -c 'node -e ""'\` (Node start-up alone): p50 ${f(nodeP50)} ms, p95 ${f(pct(floor, 0.95))} ms.`,
];
console.log(out.join('\n'));
const fails = rows.filter((r) => r.p95 >= (r.ev === 'SessionStart' ? 1500 : 150));
process.exit(fails.length ? 1 : 0);
