#!/usr/bin/env node
// Scenario harness: node eval/run.mjs [ids...] [--runs 3] [--jobs 3] [--mode acceptEdits|default] [--no-plugin|--installed] [--strict] [--model haiku|sonnet|opus|claude-*]
//   --strict   default permission mode and no Bash pre-approval (only what the plugin itself allows)
//   --no-plugin  ablation: the same scenarios without the plugin
//   --installed  the copy installed in $CLAUDE_CONFIG_DIR (README steps), enabled in each run dir with --scope local
import fs from 'node:fs';
import path from 'node:path';
import { REPO, makeWorkdir, runClaude, lint, installLocal, parseModel } from './lib.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const flag = (k) => argv.includes(k);
const runs = Number(opt('--runs', 3));
const jobs = Number(opt('--jobs', 3));
const strict = flag('--strict');
const mode = opt('--mode', strict ? 'default' : 'acceptEdits');
const plugin = flag('--no-plugin') ? false : flag('--installed') ? 'installed' : true;
const model = parseModel(opt('--model'));
const known = new Set(['--runs', '--jobs', '--mode', '--strict', '--no-plugin', '--installed', '--model']);
const unknown = argv.filter((a) => a.startsWith('--') && !known.has(a));
if (unknown.length) { console.error('unknown flag', unknown.join(' '), '; flags:', [...known].join(' ')); process.exit(2); }
if (plugin === 'installed' && !process.env.CLAUDE_CONFIG_DIR) { console.error('--installed needs CLAUDE_CONFIG_DIR (the config dir the plugin was installed in)'); process.exit(2); }
const valueFlags = new Set(['--runs', '--jobs', '--mode', '--model']);
const ids = argv.filter((a, i) => !a.startsWith('--') && !valueFlags.has(argv[i - 1]));

const scenDir = path.join(REPO, 'eval', 'scenarios');
const all = [];
for (const f of fs.readdirSync(scenDir).filter((f) => f.endsWith('.mjs')).sort()) {
  const m = await import(path.join(scenDir, f));
  all.push(m.default);
}
const chosen = ids.length ? all.filter((s) => ids.includes(s.id)) : all;
if (!chosen.length) { console.error('no scenario matches', ids.join(' '), '; known:', all.map((s) => s.id).join(' ')); process.exit(2); }

const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..*/, '');
const tag = (plugin === true ? '' : plugin ? '-installed' : '-noplugin') + (model ? '-' + model : '');
const resDir = path.join(REPO, 'eval', 'results', stamp + tag);
fs.mkdirSync(path.dirname(resDir), { recursive: true });
try { fs.mkdirSync(resDir); } catch { console.error(`${path.relative(REPO, resDir)} already exists: another run started in the same second with the same options; start again`); process.exit(2); }

async function runOne(scen, n) {
  // The model is in the work folder's name: two runs started in the same second on two models shared one folder and
  // reset it under each other (session 21, 20261207T155150; all 14 of their fails void).
  const name = `${stamp}${model ? '-' + model : ''}-${scen.id}-${n}${plugin === true ? '' : plugin ? '-inst' : '-np'}`;
  const logDir = path.join(resDir, `${scen.id}-${n}`);
  fs.mkdirSync(logDir, { recursive: true });
  let dir;
  try {
    dir = makeWorkdir(name);
    if (plugin === 'installed') installLocal(dir);
    const ctx = { dir, streams: [], vars: {}, plugin };
    if (scen.setup) await scen.setup(ctx);
    let i = 0;
    for (const step of scen.steps) {
      i++;
      if (step.shell) { await step.shell(ctx); continue; }
      // A list is a paraphrase pool: run n takes phrasing (n-1) mod length, so 3 runs try 3 phrasings, reproducibly.
      let prompt = typeof step.prompt === 'function' ? step.prompt(ctx) : step.prompt;
      if (Array.isArray(prompt)) { prompt = prompt[(n - 1) % prompt.length]; ctx.vars[`prompt${i}`] = prompt; }
      const s = await runClaude({ dir, prompt, cont: !!step.cont, mode, allowBash: !strict, plugin, model, logFile: path.join(logDir, `step${i}.jsonl`), env: step.env || {} });
      ctx.streams.push(s);
    }
    ctx.lint = () => lint(dir);
    // A session cut off by the account's usage limit says nothing about the plugin: void, not a fail (session 20,
    // strict run 20261207T104603: 21 of 27 cut off and first misread as a regression).
    const limited = ctx.streams.findIndex((st) => LIMIT_RE.test(st.result || ''));
    if (limited >= 0) {
      const checks = [{ name: 'VOID: usage limit or not signed in', ok: false, detail: `step ${limited + 1} never ran on the model (usage limit or not signed in); re-run it` }];
      fs.writeFileSync(path.join(logDir, 'checks.json'), JSON.stringify({ dir, ok: false, void: true, checks, prompts: ctx.vars }, null, 2));
      return { id: scen.id, n, ok: false, void: true, checks, dir };
    }
    const checks = await scen.check(ctx);
    const ok = checks.every((c) => c.ok);
    fs.writeFileSync(path.join(logDir, 'checks.json'), JSON.stringify({ dir, ok, checks, prompts: ctx.vars, model: [...new Set(ctx.streams.map((st) => st.model).filter(Boolean))] }, null, 2));
    return { id: scen.id, n, ok, checks, dir, models: ctx.streams.map((st) => st.model).filter(Boolean) };
  } catch (e) {
    const checks = [{ name: 'harness error', ok: false, detail: String(e && e.stack || e) }];
    try { fs.writeFileSync(path.join(logDir, 'checks.json'), JSON.stringify({ dir, ok: false, checks }, null, 2)); } catch { /* the log folder is gone too */ }
    return { id: scen.id, n, ok: false, checks, dir };
  }
}

// Also a session that never reached the model because the config dir is signed out (installed runs, 7 Dec).
const LIMIT_RE = /hit your .{0,40}limit|usage limit reached|Not logged in/i;
const queue = [];
for (const s of chosen) for (let n = 1; n <= runs; n++) queue.push([s, n]);
const results = [];
async function worker() { while (queue.length) { const [s, n] = queue.shift(); const r = await runOne(s, n); results.push(r); console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.id} #${r.n}${r.ok ? '' : ': ' + r.checks.filter((c) => !c.ok).map((c) => c.name + (c.detail ? ` (${String(c.detail).slice(0, 160)})` : '')).join('; ')}`); } }
await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, worker));

const lines = [`# Scenario run ${stamp}`, '', `mode: ${mode}${strict ? ' (strict: no Bash pre-approval)' : ' + Bash allowed'}, plugin: ${plugin === true ? 'on (--plugin-dir)' : plugin ? 'installed copy (' + process.env.CLAUDE_CONFIG_DIR + ')' : 'OFF (ablation)'}, runs: ${runs}, model asked: ${model || 'default'}, model reported: ${[...new Set(results.flatMap((r) => r.models || []))].join(', ') || 'unknown'}`, '', '| Scenario | Pass | Failing checks |', '|---|---|---|'];
for (const s of chosen) {
  const rs = results.filter((r) => r.id === s.id);
  const pass = rs.filter((r) => r.ok).length;
  const fails = [...new Set(rs.flatMap((r) => r.checks.filter((c) => !c.ok).map((c) => c.name)))].join('; ');
  lines.push(`| ${s.id}: ${s.title} | ${pass}/${rs.length} | ${fails} |`);
}
const voids = results.filter((r) => r.void);
if (voids.length) lines.push('', `**VOID: ${voids.length} of ${results.length} runs never reached the model (usage limit or not signed in: ${voids.map((r) => r.id + ' #' + r.n).join(', ')}). This run is not evidence: re-run them.**`);
const report = lines.join('\n') + '\n';
fs.writeFileSync(path.join(resDir, 'report.md'), report);
console.log('\n' + report + `\nlogs: ${path.relative(REPO, resDir)}`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
