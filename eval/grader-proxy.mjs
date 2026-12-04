#!/usr/bin/env node
// Grader proxy (harness only; the plugin itself makes no model call). For every line the plugin kept in a scenario run,
// ask a model the three grader questions from the line alone, as a reader of the rendered file sees it (the trailing
// <!-- m:… --> comment is stripped): why was this decided, where did it come from (who, when, in what situation), and
// where does it apply. A line passes when all three are answered from its own words. Wording problems are listed too.
//   node eval/grader-proxy.mjs <run stamp, e.g. 20261204T103405> [--jobs 3] [--model sonnet]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { RUNS, REPO, keptFiles, claudeEnv } from './lib.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const stamp = argv.find((a, i) => !a.startsWith('--') && !['--jobs', '--model'].includes(argv[i - 1]));
if (!stamp) { console.error('usage: node eval/grader-proxy.mjs <run stamp> [--jobs 3] [--model sonnet]'); process.exit(2); }
const jobs = Number(opt('--jobs', 3));
const model = opt('--model', 'sonnet');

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
too long to scan, contradictory scope). Reply with ONLY a JSON array, one object per line, in order:
[{"n":1,"why":"…","origin":"…","applies":"…","problems":["…"]}]`;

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

const missing = (v) => !v || /^\s*MISSING\b/i.test(String(v));
let pass = 0;
const rows = [];
for (const it of items) {
  const a = it.answer;
  const gaps = a.error ? ['error'] : ['why', 'origin', 'applies'].filter((k) => missing(a[k]));
  const ok = !gaps.length;
  if (ok) pass++;
  rows.push({ ...it, ok, gaps, problems: (a.problems || []).filter(Boolean) });
}
const outDir = path.join(REPO, 'eval', 'results', `${stamp}-proxy`);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'answers.json'), JSON.stringify(rows, null, 2));
const withProblems = rows.filter((r) => r.problems.length);
const md = [`# Grader proxy for run ${stamp} (model: ${model})`, '',
  `${pass}/${rows.length} kept lines answer all three questions (why / where it came from / where it applies) from their own words.`,
  `${withProblems.length} lines have at least one wording problem noted.`, '',
  '| Run | Line (as rendered) | Missing | Problems |', '|---|---|---|---|',
  ...rows.map((r) => `| ${r.run} | ${r.shown.replace(/\|/g, '\\|').slice(0, 220)} | ${r.gaps.join(', ')} | ${r.problems.join('; ').replace(/\|/g, '\\|').slice(0, 220)} |`)].join('\n') + '\n';
fs.writeFileSync(path.join(outDir, 'report.md'), md);
console.log(md.split('\n').slice(0, 4).join('\n'));
console.log('report:', path.relative(REPO, path.join(outDir, 'report.md')));
