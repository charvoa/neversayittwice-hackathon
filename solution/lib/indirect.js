'use strict';
// What a command runs by another name: a package script (`pnpm db:reset`, `npm test` with its pretest) or a make
// target (its recipe and the targets it depends on). The guard checks these bodies as well as the command itself, so
// a refused command or a write into a guarded folder is the same break when it goes through a script.
// Files are read only when a segment starts with make or a package manager; anything unreadable means "nothing to add".
const fs = require('node:fs');
const path = require('node:path');
const SW = require('./shellwrites');

const PM = new Set(['npm', 'pnpm', 'yarn', 'bun']);
// Package-manager commands that are not scripts, even when a script has the same name.
const BUILTIN = new Set(['install', 'i', 'add', 'remove', 'rm', 'uninstall', 'exec', 'dlx', 'x', 'why', 'list', 'ls', 'update', 'up',
  'upgrade', 'outdated', 'init', 'create', 'publish', 'pack', 'link', 'unlink', 'ci', 'audit', 'config', 'store', 'cache', 'info',
  'view', 'login', 'logout', 'whoami', 'version', 'help', 'import', 'prune', 'rebuild', 'root', 'bin', 'env', 'set', 'get']);
const NPM_LIFECYCLE = new Set(['test', 't', 'start', 'stop', 'restart']);
const MAX_DEPTH = 3;
const MAX_OUT = 40;

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

// The script a package-manager segment runs, or null.
function scriptOf(words) {
  const w = words.slice();
  w[0] = path.basename(w[0]);
  if (!PM.has(w[0])) return null;
  let i = 1;
  while (i < w.length && /^-/.test(w[i])) i += /^--(filter|dir|prefix|workspace)$|^-[CFw]$/.test(w[i]) ? 2 : 1;
  const sub = w[i];
  if (!sub) return null;
  if (sub === 'run' || sub === 'run-script') {
    let j = i + 1;
    while (j < w.length && /^-/.test(w[j])) j++;
    return w[j] ? { name: w[j], explicit: true } : null;
  }
  if (w[0] === 'npm') return NPM_LIFECYCLE.has(sub) ? { name: sub === 't' ? 'test' : sub, explicit: false } : null;
  if (BUILTIN.has(sub)) return null;
  return { name: sub, explicit: false };
}

function scriptBodies(dir, name) {
  const pkg = readJson(path.join(dir, 'package.json'));
  const scripts = pkg && typeof pkg.scripts === 'object' && pkg.scripts ? pkg.scripts : null;
  if (!scripts || typeof scripts[name] !== 'string') return [];
  return ['pre' + name, name, 'post' + name].filter((n) => typeof scripts[n] === 'string').map((n) => scripts[n]);
}

// Makefile → { targets: Map(name → { deps, recipe }), first }
function parseMakefile(text) {
  const targets = new Map();
  let first = null, cur = null;
  const rows = text.replace(/\\\r?\n/g, ' ').split(/\r?\n/);
  for (const row of rows) {
    if (/^\t/.test(row)) {
      if (cur) for (const t of cur) targets.get(t).recipe.push(row.slice(1).replace(/^[@+\-\s]+/, ''));
      continue;
    }
    if (!row.trim() || /^\s*#/.test(row)) continue;
    const m = /^([^\s:=#][^:=#]*?)\s*::?(?!=)\s*([^;#]*)(?:;(.*))?$/.exec(row);
    if (!m || /^\s*(export|override|define|include|ifn?eq|ifn?def|else|endif)\b/.test(row)) { cur = null; continue; }
    cur = m[1].split(/\s+/).filter(Boolean);
    for (const t of cur) {
      if (!targets.has(t)) targets.set(t, { deps: [], recipe: [] });
      targets.get(t).deps.push(...m[2].split(/\s+/).filter(Boolean));
      if (m[3] && m[3].trim()) targets.get(t).recipe.push(m[3].trim());
      if (!first && !t.startsWith('.') && !/[%$]/.test(t)) first = t;
    }
  }
  return { targets, first };
}

function makeOf(words) {
  if (!['make', 'gmake'].includes(path.basename(words[0]))) return null;
  let dir = '.', file = null;
  const goals = [];
  for (let i = 1; i < words.length; i++) {
    const x = words[i];
    if (x === '-C' || x === '--directory') { dir = path.join(dir, words[++i] || '.'); continue; }
    if (x === '-f' || x === '--file' || x === '--makefile') { file = words[++i]; continue; }
    if (/^-/.test(x) || /=/.test(x)) continue;
    goals.push(x);
  }
  return { dir, file, goals };
}

function makeBodies(root, mk) {
  const base = path.join(root, mk.dir);
  const names = mk.file ? [mk.file] : ['GNUmakefile', 'makefile', 'Makefile'];
  let text = null;
  for (const n of names) { try { text = fs.readFileSync(path.join(base, n), 'utf8'); break; } catch { /* next */ } }
  if (text == null) return [];
  const { targets, first } = parseMakefile(text);
  const out = [];
  const seen = new Set();
  const visit = (t, depth) => {
    if (seen.has(t) || depth > 4 || !targets.has(t)) return;
    seen.add(t);
    const r = targets.get(t);
    for (const d of r.deps) visit(d, depth + 1);
    for (const line of r.recipe) out.push(line.replace(/\$[({]MAKE[)}]/g, 'make'));
  };
  for (const g of (mk.goals.length ? mk.goals : [first].filter(Boolean))) visit(g, 0);
  // A recipe runs in the Makefile's folder: say so, so relative writes resolve there.
  return mk.dir === '.' ? out : out.map((c) => `cd ${mk.dir} && ${c}`);
}

// `sh scripts/x.sh`, `bash -e x.sh`, `./scripts/x.sh`: the script's own lines (audit D-9). A project file only,
// at most 64 KB; `sh -n` (syntax check only) runs nothing.
const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh']);
function shellFileOf(dir, words) {
  const b = path.basename(words[0]);
  let file = null, label = null;
  if (SHELLS.has(b)) {
    let i = 1;
    while (i < words.length && /^-/.test(words[i])) { if (/^-[a-z]*[nc]/.test(words[i])) return null; i++; }
    file = words[i]; label = `${b} ${file}`;
  } else if (words[0].includes('/') && /\.(?:sh|bash)$|^\.\//.test(words[0])) { file = words[0]; label = file; }
  if (!file) return null;
  const abs = path.resolve(dir, file);
  const rel = path.relative(dir, abs);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  let text;
  try { if (fs.statSync(abs).size > 64 * 1024) return null; text = fs.readFileSync(abs, 'utf8'); } catch { return null; }
  if (text.includes('\u0000')) return null;
  const body = text.replace(/\\\r?\n/g, ' ').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  return { body, label };
}

// [{ via, cmd }]: every command body reached from cmd through scripts or make targets, depth-limited, no loops.
function expand(dir, cmd) {
  const out = [];
  const seen = new Set();
  const walk = (c, via, depth) => {
    if (depth > MAX_DEPTH || out.length >= MAX_OUT) return;
    let segs;
    try { segs = SW.segments(c); } catch { return; }
    for (const s of segs) {
      if (!s.words.length) continue;
      let bodies = [], label = null;
      const sc = scriptOf(s.words);
      if (sc) { bodies = scriptBodies(dir, sc.name); label = `${path.basename(s.words[0])} ${sc.explicit ? 'run ' : ''}${sc.name}`; }
      const mk = !sc && makeOf(s.words);
      if (mk) { bodies = makeBodies(dir, mk); label = ['make', ...mk.goals].join(' '); }
      const sh = !sc && !mk && shellFileOf(dir, s.words);
      if (sh) { bodies = sh.body; label = sh.label; }
      for (const b of bodies) {
        const key = label + '\u0000' + b;
        if (seen.has(key)) continue;
        seen.add(key);
        const v = via || label;
        out.push({ via: v, cmd: b });
        walk(b, v, depth + 1);
      }
    }
  };
  walk(String(cmd || ''), null, 0);
  return out;
}

module.exports = { expand, parseMakefile, scriptOf };
