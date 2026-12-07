// Builds eval/evidence/<run>/ from local run results, so every number docs/STATUS.md cites can be checked from the
// public repo without raw transcripts. Per run: the run's report.md; per scenario try: checks.json and kept.md (the
// lines the plugin kept, read from the try's project folder: every instruction-file line with an `<!-- m:` id, and the
// history file). Grader-proxy runs: report.md and answers.json. Synthetic secrets planted by the Secret scenarios are
// masked as <secret> with the same patterns as ./check. Local paths are replaced: the sandbox root by
// <sandbox>, the home folder by ~, the user name by <user>. Step transcripts (step*.jsonl) are never copied.
// Usage: node eval/evidence.mjs [run ...]   (default: every run id docs/STATUS.md cites that exists in eval/results/)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RESULTS = path.join(REPO, 'eval', 'results');
const OUT = path.join(REPO, 'eval', 'evidence');
const HOME = os.homedir();
const SANDBOX = path.join(HOME, 'Developer', 'nsit-sandbox');
const USER = os.userInfo().username;
const RUN_RE = /20\d{6}T\d{6}(?:-[a-z0-9]+)*/g;

const SECRET_RE = new RegExp([
  'sk-(?:ant-)?[A-Za-z0-9_-]{20,}', '(?:ghp|gho|ghs|ghu|ghr)_[A-Za-z0-9]{30,}', 'github_pat_[A-Za-z0-9_]{30,}', 'npm_[A-Za-z0-9]{30,}',
  'AKIA[0-9A-Z]{16}', 'xox[abprs]-[A-Za-z0-9-]{10,}', '-----BEGIN [A-Z ]*PRIVATE KEY-----', '[Bb]earer [A-Za-z0-9._~+/-]{20,}',
].join('|'), 'g');
const URL_CRED_RE = /([a-z][a-z0-9+.-]*:\/\/)[^/\s@]*:[^/\s@]*@/g; // the whole user:password part
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function sanitise(text) {
  let t = String(text).replace(SECRET_RE, '<secret>').replace(URL_CRED_RE, '$1<secret>@');
  for (const p of [fs.existsSync(SANDBOX) ? fs.realpathSync(SANDBOX) : null, SANDBOX]) if (p) t = t.split(p).join('<sandbox>');
  for (const p of [fs.realpathSync(HOME), HOME]) t = t.split(p).join('~');
  t = t.replace(/\/private\/tmp\/[^\s"')]*/g, '<tmp>').replace(/\/(?:private\/)?var\/folders\/[^\s"')]*/g, '<tmp>');
  if (USER.length > 3) t = t.replace(new RegExp(`\\b${esc(USER)}\\b`, 'g'), '<user>');
  return t;
}

function instructionFiles(dir) {
  const out = [];
  const walk = (d, depth) => {
    let list; try { list = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of list) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        if (['node_modules', '.git', 'target', 'build', 'dist', '_build', 'deps', 'vendor', '.tools'].includes(e.name)) continue;
        if (e.name.startsWith('.') && e.name !== '.claude') continue;
        if (depth < 6) walk(p, depth + 1);
      } else if (/^CLAUDE(\.local)?\.md$/.test(e.name) || (p.includes(`${path.sep}.claude${path.sep}`) && e.name.endsWith('.md'))) out.push(p);
    }
  };
  walk(dir, 0);
  return out.sort();
}

function keptLines(dir) {
  if (!dir || !fs.existsSync(dir)) return null;
  const parts = [];
  for (const f of instructionFiles(dir)) {
    const rel = path.relative(dir, f);
    const text = fs.readFileSync(f, 'utf8');
    const lines = /(^|\/)HISTORY\.md$/.test(rel) ? text.split('\n').filter((l) => l.trim()) : text.split('\n').filter((l) => /<!-- m:/.test(l));
    if (lines.length) parts.push(`### ${rel}\n\n${lines.join('\n')}\n`);
  }
  return parts.length ? parts.join('\n') : '(no kept lines)\n';
}

function write(file, text) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, sanitise(text)); }

export function build(run) {
  const src = path.join(RESULTS, run);
  if (!fs.existsSync(src)) return { run, ok: false, why: 'not in eval/results' };
  const dst = path.join(OUT, run);
  fs.rmSync(dst, { recursive: true, force: true });
  let tries = 0;
  for (const name of ['report.md', 'answers.json', 'summary.md', 'summary.json']) {
    const f = path.join(src, name);
    if (fs.existsSync(f)) write(path.join(dst, name), fs.readFileSync(f, 'utf8'));
  }
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const cj = path.join(src, e.name, 'checks.json');
    if (!fs.existsSync(cj)) continue;
    const raw = fs.readFileSync(cj, 'utf8');
    write(path.join(dst, e.name, 'checks.json'), raw);
    let dir = null; try { dir = JSON.parse(raw).dir; } catch { /* not JSON */ }
    const kept = keptLines(dir);
    write(path.join(dst, e.name, 'kept.md'), kept == null ? '(the try\'s project folder is no longer on disk)\n' : kept);
    tries++;
  }
  return { run, ok: true, tries };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  let runs = process.argv.slice(2);
  if (!runs.length) runs = [...new Set(fs.readFileSync(path.join(REPO, 'docs', 'STATUS.md'), 'utf8').match(RUN_RE) || [])].sort();
  for (const r of runs) {
    const res = build(r);
    console.log(res.ok ? `${r}: ${res.tries} tries` : `${r}: skipped (${res.why})`);
  }
}
