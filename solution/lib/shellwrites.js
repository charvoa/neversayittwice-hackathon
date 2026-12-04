'use strict';
// Enough shell reading to guard rules: split a command into simple commands (chains, pipes, subshells, `sh -c`,
// `env`/`sudo` prefixes, here-doc bodies skipped) and find the files a command writes, moves or removes.
const path = require('node:path');

// Tokens: {w: word} | {op: ';'|'|'|'&'|'('|')'} | {redir: '>'|'>>'|'<'|..., to: word|null}
function tokenize(cmd) {
  const s = String(cmd || '');
  const toks = [];
  const heredocs = [];
  let cur = '', started = false, q = null;
  const push = () => { if (started) toks.push({ w: cur }); cur = ''; started = false; };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q === "'") { if (c === "'") q = null; else cur += c; continue; }
    if (q === '"') {
      if (c === '"') q = null;
      else if (c === '\\' && i + 1 < s.length && /["\\$`]/.test(s[i + 1])) cur += s[++i];
      else cur += c;
      continue;
    }
    if (c === "'" || c === '"') { q = c; started = true; continue; }
    if (c === '\\' && i + 1 < s.length) { if (s[i + 1] !== '\n') cur += s[i + 1]; i++; started = true; continue; }
    if (c === '$' && s[i + 1] === '(') {
      // keep a command substitution as part of the word, literally
      let depth = 0, j = i;
      for (; j < s.length; j++) { if (s[j] === '(') depth++; else if (s[j] === ')' && --depth === 0) break; }
      cur += s.slice(i, j + 1); started = true; i = j; continue;
    }
    if (c === '\n') {
      push(); toks.push({ op: ';' });
      // skip here-doc bodies that start on the next line
      while (heredocs.length) {
        const delim = heredocs.shift();
        let j = i + 1;
        for (;;) {
          const nl = s.indexOf('\n', j);
          const line = s.slice(j, nl < 0 ? s.length : nl);
          if (line.replace(/^\t+/, '') === delim || nl < 0) { i = nl < 0 ? s.length : nl; break; }
          j = nl + 1;
        }
      }
      continue;
    }
    if (/\s/.test(c)) { push(); continue; }
    if (c === ';' || c === '(' || c === ')') { push(); toks.push({ op: c }); continue; }
    if (c === '|' || c === '&') {
      if (c === '&' && s[i + 1] === '>') { push(); const app = s[i + 2] === '>'; i += app ? 2 : 1; toks.push({ redir: app ? '>>' : '>' }); continue; }
      push();
      if (s[i + 1] === c) i++;
      else if (c === '|' && s[i + 1] === '&') i++;
      toks.push({ op: c === '&' ? '&' : '|' });
      continue;
    }
    if (c === '>' || c === '<') {
      // a leading fd number belongs to the redirect: 2> 2>> 1>&2
      if (started && /^\d+$/.test(cur)) { cur = ''; started = false; } else push();
      let op = c;
      if (c === '<' && s[i + 1] === '<') {
        op = '<<'; i++;
        if (s[i + 1] === '<') { op = '<<<'; i++; }
        else {
          if (s[i + 1] === '-') i++;
          const m = /^\s*(['"]?)([\w.-]+)\1/.exec(s.slice(i + 1));
          if (m) { heredocs.push(m[2]); i += m[0].length; }
          toks.push({ redir: '<<' });
          continue;
        }
      } else if (c === '>' && s[i + 1] === '>') { op = '>>'; i++; } else if (c === '>' && s[i + 1] === '|') i++;
      if (s[i + 1] === '&') { i++; while (/[\d-]/.test(s[i + 1] || '')) i++; toks.push({ redir: 'dup' }); continue; }
      toks.push({ redir: op });
      continue;
    }
    cur += c; started = true;
  }
  push();
  // attach redirect targets
  const out = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.redir && t.redir !== 'dup' && t.redir !== '<<' && toks[i + 1] && toks[i + 1].w != null) { out.push({ redir: t.redir, to: toks[i + 1].w }); i++; } else if (t.redir) out.push({ redir: t.redir, to: null });
    else out.push(t);
  }
  return out;
}

const PREFIX = new Set(['command', 'exec', 'nohup', 'time', 'builtin', 'noglob']);
const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh']);

function base(w) { return path.basename(String(w || '')); }

// Strip `VAR=x`, `env [-i] [-u N] VAR=x`, `sudo [-E] [-u user]`, `nice`, `command`, `exec`, `time`, `nohup`.
function unwrap(words) {
  let w = words.slice();
  for (let guard = 0; guard < 10 && w.length; guard++) {
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(w[0])) { w.shift(); continue; }
    const b = base(w[0]);
    if (b === 'env') { w.shift(); while (w.length && (/^-/.test(w[0]) || /^[A-Za-z_][A-Za-z0-9_]*=/.test(w[0]))) { const f = w.shift(); if (f === '-u' || f === '-C' || f === '-S') w.shift(); } continue; }
    if (b === 'sudo' || b === 'doas') { w.shift(); while (w.length && /^-/.test(w[0])) { const f = w.shift(); if (/^-[ugpCDhrt]$/.test(f)) w.shift(); } continue; }
    if (b === 'nice') { w.shift(); while (w.length && /^-/.test(w[0])) { const f = w.shift(); if (f === '-n') w.shift(); } continue; }
    if (PREFIX.has(b)) { w.shift(); while (w.length && /^-/.test(w[0])) w.shift(); continue; }
    break;
  }
  return w;
}

// The simple commands in a command line: [{words, redirects}], with `sh -c '…'` opened up.
function segments(cmd, depth = 0) {
  const out = [];
  let cur = { words: [], redirects: [] };
  const flush = () => {
    if (cur.words.length || cur.redirects.length) {
      const words = unwrap(cur.words);
      if (words.length && SHELLS.has(base(words[0])) && depth < 3) {
        const ci = words.findIndex((x, i) => i > 0 && /^-[a-z]*c[a-z]*$/.test(x));
        if (ci > 0 && words[ci + 1] != null) {
          const inner = segments(words[ci + 1], depth + 1);
          if (inner.length && cur.redirects.length) inner[inner.length - 1].redirects.push(...cur.redirects);
          out.push(...inner);
          cur = { words: [], redirects: [] };
          return;
        }
      }
      out.push({ words, redirects: cur.redirects });
    }
    cur = { words: [], redirects: [] };
  };
  for (const t of tokenize(cmd)) {
    if (t.op) flush();
    else if (t.redir) cur.redirects.push(t);
    else cur.words.push(t.w);
  }
  flush();
  return out;
}

const NOT_FILES = /^(\/dev\/(null|stdout|stderr|tty|fd\/\d+)|-)$/;

function nonFlags(args) { return args.filter((a) => !/^-/.test(a)); }

function sedTargets(args) {
  let inPlace = false, script = false;
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-e' || a === '-f' || a === '--expression' || a === '--file') { script = true; i++; continue; }
    if (/^--expression=|^--file=/.test(a)) { script = true; continue; }
    if (a === '--in-place' || /^--in-place=/.test(a)) { inPlace = true; continue; }
    if (/^-[A-Za-z]/.test(a) && !a.startsWith('--')) {
      const letters = /^-([A-Za-z]+)/.exec(a)[1];
      if (letters.includes('i')) { inPlace = true; if (a === '-i' && args[i + 1] === '') i++; }
      if (/^-[A-Za-z]*e$/.test(a) && !letters.includes('i')) { script = true; i++; }
      continue;
    }
    rest.push(a);
  }
  if (!inPlace) return [];
  return script ? rest : rest.slice(1);
}

function perlTargets(args) {
  let inPlace = false, script = false;
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (/^-[A-Za-z]/.test(a)) {
      const letters = /^-([A-Za-z]+)/.exec(a)[1];
      if (letters.includes('i')) inPlace = true;
      if (letters.endsWith('e') || letters.endsWith('E')) { script = true; i++; }
      continue;
    }
    rest.push(a);
  }
  if (!inPlace) return [];
  return script ? rest : rest.slice(1);
}

// Paths (as written in the command) that it writes, appends, moves, copies onto or removes.
function writeTargets(cmd) {
  const out = new Set();
  for (const seg of segments(cmd)) {
    for (const r of seg.redirects) if (r.to && /^(>|>>|>\|)$/.test(r.redir) && !NOT_FILES.test(r.to)) out.add(r.to);
    const w = seg.words;
    if (!w.length) continue;
    const prog = base(w[0]);
    const args = w.slice(1);
    let t = [];
    if (prog === 'tee') t = nonFlags(args);
    else if (prog === 'sed' || prog === 'gsed') t = sedTargets(args);
    else if (prog === 'perl') t = perlTargets(args);
    else if (prog === 'mv') t = nonFlags(args);
    else if (prog === 'cp' || prog === 'install' || prog === 'rsync') {
      const nf = nonFlags(args);
      if (nf.length >= 2) {
        const dest = nf[nf.length - 1];
        t = [dest];
        if (dest.endsWith('/') || nf.length > 2) for (const src of nf.slice(0, -1)) t.push(dest.replace(/\/?$/, '/') + path.basename(src.replace(/\/$/, '')));
      }
    } else if (['rm', 'rmdir', 'unlink', 'shred', 'touch'].includes(prog)) t = nonFlags(args);
    else if (prog === 'truncate') { const a = args.slice(); t = []; for (let i = 0; i < a.length; i++) { if (a[i] === '-s') { i++; continue; } if (!/^-/.test(a[i])) t.push(a[i]); } }
    else if (prog === 'dd') t = args.filter((a) => a.startsWith('of=')).map((a) => a.slice(3));
    for (const x of t) if (x && !NOT_FILES.test(x)) out.add(x);
  }
  return [...out];
}

module.exports = { tokenize, segments, writeTargets, unwrap };
