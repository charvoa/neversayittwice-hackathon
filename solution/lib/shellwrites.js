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

// Strip `VAR=x`, `env [-i] [-u N] VAR=x`, `sudo [-E] [-u user]`, `timeout [opts] N`, `nice`, `command`, `exec`, `time`, `nohup`.
function unwrap(words) {
  let w = words.slice();
  for (let guard = 0; guard < 10 && w.length; guard++) {
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(w[0])) { w.shift(); continue; }
    const b = base(w[0]);
    if (b === 'env') { w.shift(); while (w.length && (/^-/.test(w[0]) || /^[A-Za-z_][A-Za-z0-9_]*=/.test(w[0]))) { const f = w.shift(); if (f === '-u' || f === '-C' || f === '-S') w.shift(); } continue; }
    if (b === 'sudo' || b === 'doas') { w.shift(); while (w.length && /^-/.test(w[0])) { const f = w.shift(); if (/^-[ugpCDhrt]$/.test(f)) w.shift(); } continue; }
    // `timeout [-s SIG] [-k DUR] [--opts] DURATION cmd …` (fresh-eyes F13b)
    if (b === 'timeout' || b === 'gtimeout') {
      w.shift();
      while (w.length && /^-/.test(w[0])) { const f = w.shift(); if (f === '-s' || f === '-k' || f === '--signal' || f === '--kill-after') w.shift(); }
      if (w.length && /^\d+(?:\.\d+)?[smhd]?$/.test(w[0])) w.shift();
      continue;
    }
    if (b === 'nice') { w.shift(); while (w.length && /^-/.test(w[0])) { const f = w.shift(); if (f === '-n') w.shift(); } continue; }
    // `command -v x`, `command -V x` only look x up (audit D-7)
    if (b === 'command' && w.slice(1).some((f) => /^-[a-zA-Z]*[vV]/.test(f)) && /^-/.test(w[1] || '')) return [];
    if (PREFIX.has(b)) { w.shift(); while (w.length && /^-/.test(w[0])) w.shift(); continue; }
    // `… | xargs [-0] [-I {}] [-n N] cmd …` and `corepack npm …` run the command that follows
    if (b === 'xargs') { w.shift(); while (w.length && /^-/.test(w[0])) { const f = w.shift(); if (/^-[InPLdaEs]$/.test(f)) w.shift(); } continue; }
    if (b === 'corepack' && w[1] && /^(npm|pnpm|yarn|npx|pnpx)$/.test(w[1])) { w.shift(); continue; }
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
      // `$(echo npm) test`: a substitution that only prints a word is that word
      const words = unwrap(cur.words.map((x, i, all) => { const m = all.length > 1 && /^\$\((?:echo|printf)\s+(?:-n\s+)?['"]?([\w@.\/:+-]+)['"]?\s*\)$/.exec(x); return m ? m[1] : x; }));
      if (words.length && base(words[0]) === 'eval' && depth < 3) {
        out.push(...segments(words.slice(1).join(' '), depth + 1));
        cur = { words: [], redirects: [] };
        return;
      }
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
// Quoted path-like strings in an interpreter one-liner that writes, moves or removes files.
const SCRIPT_WRITE = /\bopen\s*\([^)]*,\s*['"][wax+]|\bwrite(?:FileSync|File|_text|_bytes)?\s*\(|\bappendFile(?:Sync)?\s*\(|\b(?:unlink|rm|rmSync|remove|rename|renameSync|copyFile|copyFileSync|copy|copy2|move|truncate)\s*\(|File\.(?:write|open\([^)]*['"][wa])/;
function scriptTargets(script) {
  if (!SCRIPT_WRITE.test(script)) return [];
  const out = [];
  for (const m of String(script).matchAll(/(['"])([^'"\s]+)\1/g)) {
    const v = m[2];
    if ((v.includes('/') || /\.[A-Za-z0-9]{1,6}$/.test(v)) && !/^(fs|path|utf-?8|node:\w+)$/i.test(v) && !/^[wra]\+?b?$/.test(v)) out.push(v);
  }
  return out;
}
const INTERP = { python: '-c', node: '-e', bun: '-e', deno: 'eval', ruby: '-e', php: '-r' };

// An undo: the committed or staged copy put back (`git checkout [HEAD] -- f`, `git restore f`), not new content.
const HEADISH = /^(HEAD|@)$/;
function gitUndo(sub, rest) {
  const dd = rest.indexOf('--');
  if (sub === 'checkout') return dd >= 0 && rest.slice(0, dd).filter((x) => !/^-/.test(x)).every((x) => HEADISH.test(x));
  if (sub === 'restore') {
    for (let j = 0; j < rest.length; j++) {
      const m = /^(?:-s|--source)(?:=(.*))?$/.exec(rest[j]);
      if (m) { const src = m[1] != null ? m[1] : rest[j + 1]; if (!HEADISH.test(src || '')) return false; }
      else if (/^-s./.test(rest[j]) && !HEADISH.test(rest[j].slice(2))) return false;
    }
    return true;
  }
  return false;
}

function gitTargets(args, { undo = true } = {}) {
  let i = 0;
  while (i < args.length && /^-/.test(args[i])) { if (/^-[Cc]$/.test(args[i])) i++; i++; }
  const sub = args[i], rest = args.slice(i + 1);
  const dd = rest.indexOf('--');
  if (!undo && gitUndo(sub, rest)) return [];
  if (sub === 'checkout') return dd >= 0 ? rest.slice(dd + 1) : [];
  if (sub === 'restore') { const out = []; for (let j = 0; j < rest.length; j++) { if (/^(-s|--source)$/.test(rest[j])) { j++; continue; } if (rest[j] !== '--' && !/^-/.test(rest[j])) out.push(rest[j]); } return out; }
  if (sub === 'rm' || sub === 'mv') return nonFlags(rest).filter((x) => x !== '--');
  return [];
}

// undo: false leaves out restores of the committed or staged copy (an undo of a write, audit D-3).
function writeTargets(cmd, { undo = true } = {}) {
  const out = new Set();
  let cwd = '';
  const at = (p) => (!cwd || path.posix.isAbsolute(p) || /^~/.test(p) ? p : path.posix.normalize(path.posix.join(cwd, p)) + (p.endsWith('/') ? '/' : '')).replace(/\/\/$/, '/');
  for (const seg of segments(cmd)) {
    for (const r of seg.redirects) if (r.to && /^(>|>>|>\|)$/.test(r.redir) && !NOT_FILES.test(r.to)) out.add(at(r.to));
    const w = seg.words;
    if (!w.length) continue;
    const prog = base(w[0]);
    const args = w.slice(1);
    // `cd generated && echo > client.ts` writes generated/client.ts
    if (prog === 'cd' || prog === 'pushd') {
      const d = nonFlags(args)[0];
      if (!d || d === '~' || d.startsWith('~/') || path.posix.isAbsolute(d)) cwd = d && path.posix.isAbsolute(d) ? d : '';
      else cwd = path.posix.normalize(path.posix.join(cwd || '.', d));
      if (cwd === '.') cwd = '';
      continue;
    }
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
    else if (prog === 'ln') { const nf = nonFlags(args); if (nf.length >= 2) t = [nf[nf.length - 1]]; }
    else if (prog === 'git') t = gitTargets(args, { undo });
    else if (INTERP[prog.replace(/[\d.]+$/, '')]) {
      const flag = INTERP[prog.replace(/[\d.]+$/, '')];
      const i = args.findIndex((a) => a === flag || a === '--eval' || a === '-p');
      if (i >= 0 && args[i + 1] != null) t = scriptTargets(args[i + 1]);
    }
    for (const x of t) if (x && !NOT_FILES.test(x)) out.add(at(x));
  }
  return [...out];
}

module.exports = { tokenize, segments, writeTargets, unwrap };
