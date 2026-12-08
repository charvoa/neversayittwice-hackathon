#!/usr/bin/env node
// Grader proxy (harness only; the plugin itself makes no model call). For every line the plugin kept in a scenario run,
// ask a model the three grader questions from the line alone, as a reader of the rendered file sees it (the trailing
// <!-- m:… --> comment is stripped): why was this decided, where did it come from (who, when, in what situation), and
// where does it apply. A line passes when all three are answered from its own words. Wording problems are listed too.
//   node eval/grader-proxy.mjs <run stamp, e.g. 20261204T103405> [--jobs 3] [--model sonnet]
//   node eval/grader-proxy.mjs --rescore <stamp>   re-score saved answers with the current rule (no model call)
// A line fails when a question is MISSING or its reason is circular (only restates the rule or the command): audit S-6,
// the proxy used to pass ~half the lines it called circular.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { RUNS, REPO, keptFiles, claudeEnv } from './lib.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const stamp = argv.find((a, i) => !a.startsWith('--') && !['--jobs', '--model', '--rescore'].includes(argv[i - 1])) || opt('--rescore');
const rescore = argv.includes('--rescore');
if (!stamp) { console.error('usage: node eval/grader-proxy.mjs <run stamp> [--jobs 3] [--model sonnet]'); process.exit(2); }
const jobs = Number(opt('--jobs', 3));
const model = opt('--model', 'sonnet');

// Circular: the model's own flag; for answers saved before the flag existed, its problem notes (not "not circular").
function circular(a) {
  if (typeof a.circular === 'boolean') return a.circular;
  return (a.problems || []).some((p) => CIRCULAR.test(p) && !SOFT.test(p) && !/^\s*(the )?(origin|situation|scope)\b/i.test(p));
}
// "The reason is circular" / "circular reason"; not "partly", "nearly", "not circular", nor a note on the origin.
const CIRCULAR = /\b(reason|why)\b[^.;]{0,40}\b(is|are|just|only)\b[^.;]{0,20}\b(circular|tautolog\w*|restates? the (rule|command))|\bcircular (reason|why)\b/i;
const SOFT = /\b(not|partly|partially|nearly|almost|close to|somewhat|mildly|slightly|borderline|a bit)\b[^.;]{0,12}\b(circular|tautolog|restat)/i;
const anyCircular = (a) => typeof a.circular === 'boolean' ? a.circular : (a.problems || []).some((p) => /circular|tautolog/i.test(p) && !/\bnot circular\b/i.test(p));
function score(items) {
  const missing = (v) => !v || /^\s*MISSING\b/i.test(String(v));
  return items.map((it) => {
    const a = it.answer || { error: 'no answer' };
    const gaps = a.error ? ['error'] : ['why', 'origin', 'applies'].filter((k) => missing(a[k]));
    if (!a.error && !gaps.includes('why') && circular(a)) gaps.push('why (circular)');
    return { ...it, ok: !gaps.length, gaps, problems: (a.problems || []).filter(Boolean) };
  });
}
function report(rows, outName) {
  const outDir = path.join(REPO, 'eval', 'results', `${stamp}-proxy`);
  fs.mkdirSync(outDir, { recursive: true });
  const pass = rows.filter((r) => r.ok).length;
  const withProblems = rows.filter((r) => r.problems.length);
  const md = [`# Grader proxy for run ${stamp} (model: ${model}${rescore ? ', re-scored' : ''})`, '',
    `${pass}/${rows.length} kept lines answer all three questions (why / where it came from / where it applies) from their own words, with a reason that is not circular.`,
    `${withProblems.length} lines have at least one wording problem noted; ${rows.filter((r) => anyCircular(r.answer || {})).length} have a reason the grader called circular even in part (a line fails when the grader flags its reason as circular; a partial note only lists a problem).`, '',
    '| Run | Line (as rendered) | Missing | Problems |', '|---|---|---|---|',
    ...rows.map((r) => `| ${r.run} | ${r.shown.replace(/\|/g, '\\|').slice(0, 220)} | ${r.gaps.join(', ')} | ${r.problems.join('; ').replace(/\|/g, '\\|').slice(0, 220)} |`)].join('\n') + '\n';
  fs.writeFileSync(path.join(outDir, outName), md);
  console.log(md.split('\n').slice(0, 4).join('\n'));
  console.log('report:', path.relative(REPO, path.join(outDir, outName)));
}
if (rescore) {
  const saved = JSON.parse(fs.readFileSync(path.join(REPO, 'eval', 'results', `${stamp}-proxy`, 'answers.json'), 'utf8'));
  report(score(saved.map((r) => ({ run: r.run, file: r.file, raw: r.raw, shown: r.shown, answer: r.answer || { why: r.gaps.includes('why') ? 'MISSING' : 'x', origin: r.gaps.includes('origin') ? 'MISSING' : 'x', applies: r.gaps.includes('applies') ? 'MISSING' : 'x', problems: r.problems, ...(r.gaps.includes('error') ? { error: 'saved error' } : {}) } }))), 'report-rescored.md');
  process.exit(0);
}

const dirs = fs.readdirSync(RUNS).filter((d) => d.startsWith(stamp + '-')).sort();
const items = [];
for (const d of dirs) {
  const dir = path.join(RUNS, d);
  for (const f of keptFiles(dir)) {
    if (/HISTORY\.md$/.test(f.rel)) continue;
    for (const line of f.text.split('\n')) {
      if (!/<!--\s*m:[0-9a-z]+/.test(line)) continue;
      items.push({ run: d.slice(stamp.length + 1), file: f.rel, raw: line, shown: line.replace(/\s*<!--[\s\S]*?-->\s*$/, '').trim() });
    }
  }
}
if (!items.length) { console.error('no kept lines under', RUNS, 'for', stamp); process.exit(2); }

const QUESTIONS = `You are grading a project-memory plugin. Below are lines it kept in a software project's instruction files
(CLAUDE.md or .claude/rules/*.md). A future developer reads only the line. For EACH line, answer from the line's own words only
(do not guess or use outside knowledge):
- why: why was this decided? (the reason)
- origin: where did it come from? (who, as a role; when; in what situation)
- applies: where does it apply? (the whole project, a folder, until when)
Write "MISSING" for any of the three the line does not answer. Then list wording problems a reader would trip on, if any
(e.g. unclear reason, a circular reason, a quoted chat message, a personal name, jargon, the situation repeating the rule,
too long to scan, contradictory scope). Set "circular" to true when the reason only restates the rule or the command
(e.g. "use pnpm because the project uses pnpm") instead of saying why. Reply with ONLY a JSON array, one object per line, in order:
[{"n":1,"why":"…","origin":"…","applies":"…","circular":false,"problems":["…"]}]`;

function ask(batch) {
  const prompt = QUESTIONS + '\n\nLines:\n' + batch.map((it, i) => `${i + 1}. (${it.file}) ${it.shown}`).join('\n');
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-proxy-')); // no CLAUDE.md, no project settings
  const args = ['-p', '--setting-sources', 'project', '--model', model, '--output-format', 'json', '--tools', '', '--', prompt];
  return new Promise((resolve) => {
    const c = spawn('claude', args, { cwd, env: claudeEnv(), stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    c.stdout.on('data', (d) => (out += d));
    c.on('close', () => {
      try {
        const text = JSON.parse(out).result;
        const arr = JSON.parse(text.slice(text.indexOf('['), text.lastIndexOf(']') + 1));
        resolve(arr);
      } catch (e) { resolve(batch.map(() => ({ error: 'unparsed: ' + out.slice(0, 200) }))); }
    });
  });
}

// One call per run folder (its lines together), a few in parallel.
const byRun = new Map();
for (const it of items) { if (!byRun.has(it.run)) byRun.set(it.run, []); byRun.get(it.run).push(it); }
const queue = [...byRun.values()];
async function worker() {
  while (queue.length) {
    const batch = queue.shift();
    const ans = await ask(batch);
    batch.forEach((it, i) => (it.answer = ans[i] || { error: 'no answer' }));
  }
}
await Promise.all(Array.from({ length: jobs }, worker));

const rows = score(items);
const outDir = path.join(REPO, 'eval', 'results', `${stamp}-proxy`);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'answers.json'), JSON.stringify(rows, null, 2));
report(rows, 'report.md');
