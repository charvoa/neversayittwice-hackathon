'use strict';
// Content guards: what code an Edit, Write or MultiEdit adds, for a rule like "never import moment" or "never call
// console.log". Only code files count (never the rule's own file or docs). Only what is new counts: an import or call
// already in the file, or in the replaced text, is not a new break. Comments and strings are blanked out first, so a
// mention inside them never trips anything; an import specifier is the one string kept, and only after import/from/require.
const fs = require('node:fs');
const path = require('node:path');

const JS = new Set(['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.mts', '.cts', '.vue', '.svelte', '.astro']);
const PY = new Set(['.py', '.pyi']);

function langOf(file) {
  const b = path.basename(String(file || ''));
  if (b === 'package.json') return 'pkg';
  const ext = path.extname(b).toLowerCase();
  if (JS.has(ext)) return 'js';
  if (PY.has(ext)) return 'py';
  return null;
}

// Code with comments and string contents blanked (same length), plus each string literal with its start offset.
function lexJs(src) {
  const s = String(src || '');
  let code = '';
  const strings = [];
  let i = 0;
  const regexOk = () => {
    const t = code.replace(/\s+$/, '');
    if (!t) return true;
    if (/[(,=:[!&|?{};+\-*%<>~^]$/.test(t)) return true;
    return /\b(return|typeof|instanceof|in|of|new|delete|void|throw|case|do|else|yield|await)$/.test(t);
  };
  while (i < s.length) {
    const c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { while (i < s.length && s[i] !== '\n') { code += ' '; i++; } continue; }
    if (c === '/' && d === '*') {
      const end = s.indexOf('*/', i + 2);
      const stop = end < 0 ? s.length : end + 2;
      code += s.slice(i, stop).replace(/[^\n]/g, ' ');
      i = stop;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      const start = i;
      let j = i + 1, val = '';
      while (j < s.length && s[j] !== c) {
        if (s[j] === '\\') { val += s[j + 1] || ''; j += 2; continue; }
        if (s[j] === '\n' && c !== '`') break; // an unterminated quote (prose in a template) ends at the line
        val += s[j];
        j++;
      }
      const stop = Math.min(s.length, s[j] === c ? j + 1 : j);
      strings.push({ at: start, value: val, quote: c });
      code += c + s.slice(start + 1, stop - (s[j] === c ? 1 : 0)).replace(/[^\n]/g, ' ') + (s[j] === c ? c : '');
      i = stop;
      continue;
    }
    if (c === '/' && regexOk()) {
      let j = i + 1, inClass = false;
      while (j < s.length && s[j] !== '\n') {
        if (s[j] === '\\') { j += 2; continue; }
        if (s[j] === '[') inClass = true;
        else if (s[j] === ']') inClass = false;
        else if (s[j] === '/' && !inClass) break;
        j++;
      }
      if (s[j] === '/') {
        j++;
        while (/[a-z]/i.test(s[j] || '')) j++;
        code += '/' + ' '.repeat(j - i - 2) + '/';
        i = j;
        continue;
      }
    }
    code += c;
    i++;
  }
  return { code, strings };
}

function lexPy(src) {
  const s = String(src || '');
  let code = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '#') { while (i < s.length && s[i] !== '\n') { code += ' '; i++; } continue; }
    if (c === "'" || c === '"') {
      const triple = s.slice(i, i + 3) === c.repeat(3);
      const q = triple ? c.repeat(3) : c;
      let j = i + q.length;
      while (j < s.length && s.slice(j, j + q.length) !== q) {
        if (s[j] === '\\') { j += 2; continue; }
        if (!triple && s[j] === '\n') break;
        j++;
      }
      const stop = Math.min(s.length, s.slice(j, j + q.length) === q ? j + q.length : j);
      code += s.slice(i, stop).replace(/[^\n]/g, ' ');
      i = stop;
      continue;
    }
    code += c;
    i++;
  }
  return { code, strings: [] };
}

function lex(text, lang) {
  return lang === 'py' ? lexPy(text) : lexJs(text);
}

// Module specifiers a text imports (JS/TS: import … from, import(), require(), export … from; Python: import / from … import).
function importsIn(text, lang) {
  const out = [];
  if (lang === 'py') {
    const { code } = lexPy(text);
    for (const line of code.split('\n')) {
      let m = /^\s*import\s+(.+)$/.exec(line);
      if (m) { for (const part of m[1].split(',')) { const n = /^\s*([\w.]+)/.exec(part); if (n) out.push(n[1]); } continue; }
      m = /^\s*from\s+([\w][\w.]*)\s+import\b/.exec(line);
      if (m) out.push(m[1]);
    }
    return out;
  }
  if (lang === 'pkg') {
    // "name": "^1.2.3" lines (keys of the dependency maps), without parsing a fragment as JSON
    for (const m of String(text || '').matchAll(/"(@?[\w.-]+(?:\/[\w.-]+)?)"\s*:\s*"[^"]*"/g)) out.push(m[1]);
    return out;
  }
  const { code, strings } = lexJs(text);
  for (const st of strings) {
    if (st.quote === '`' && /\$\{/.test(st.value)) continue;
    const before = code.slice(Math.max(0, st.at - 200), st.at);
    if (/(?:\bfrom|^\s*import|[;}]\s*import|\bimport\s*\(|\brequire\s*\()\s*$/.test(before) || /\bimport\s*$/.test(before)) out.push(st.value);
  }
  return out;
}


// The package a specifier names: "moment/locale/fr" -> "moment", "@scope/pkg/x" -> "@scope/pkg", "a.b" (py) -> "a".
function pkgOf(spec, lang) {
  if (lang === 'py') return spec.split('.')[0];
  if (spec.startsWith('.') || spec.startsWith('/')) return null;
  const p = spec.replace(/^node:/, '').split('/');
  return spec.startsWith('@') ? p.slice(0, 2).join('/') : p[0];
}

function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

// A code token: `console.log` -> console . log as words; `moment()` -> a call of moment. A one-word name (`toFixed`)
// is also a method: `n.toFixed(2)`, `n?.toFixed(2)` (fresh-eyes F4); a leading dot (`.toFixed()`) is a method only.
function tokenRe(tok) {
  const call = /\(\)$/.test(tok);
  const method = tok.startsWith('.');
  const parts = tok.replace(/\(\)$/, '').replace(/^\./, '').split('.').map(esc);
  // a method needs something before its dot; a one-word name may follow a dot; `console.log` never does
  const before = method ? '(?<=[\\w$)\\]?]\\s*)\\.\\s*' : parts.length === 1 ? '(?<![\\w$])' : '(?<![\\w$.])';
  return new RegExp(before + parts.join('\\s*\\.\\s*') + (call ? '\\s*\\(' : '(?![\\w$])'), 'g');
}

function count(re, s) { return (String(s).match(re) || []).length; }

// Pairs of [before, after] text the tool call produces for one file.
function pairs(tool, ti, dir) {
  if (tool === 'Write') {
    let before = '';
    const abs = path.isAbsolute(ti.file_path) ? ti.file_path : path.join(dir, ti.file_path);
    try { before = fs.readFileSync(abs, 'utf8'); } catch { /* new file */ }
    return [[before, String(ti.content || '')]];
  }
  if (tool === 'MultiEdit') return (Array.isArray(ti.edits) ? ti.edits : []).map((e) => [String(e.old_string || ''), String(e.new_string || '')]);
  if (tool === 'Edit') return [[String(ti.old_string || ''), String(ti.new_string || '')]];
  return [];
}

// What the call adds that a matcher rules out: a short description, or null.
function hit(tool, ti, dir, m) {
  const file = ti.file_path;
  const lang = langOf(file);
  if (!lang) return null;
  const imports = m.imports || [], code = m.code || [];
  if (!imports.length && !(code.length && lang !== 'pkg')) return null;
  for (const [before, after] of pairs(tool, ti, dir)) {
    if (imports.length) {
      if (lang === 'pkg') {
        // only inside a dependency map: the file as it will be decides, the fragment only says what is new
        const was = new Set(importsIn(before, 'pkg'));
        for (const name of importsIn(after, 'pkg')) if (!was.has(name) && imports.includes(name)) return `adds the dependency \`${name}\``;
      } else {
        const was = importsIn(before, lang).map((x) => pkgOf(x, lang));
        for (const spec of importsIn(after, lang)) {
          const p = pkgOf(spec, lang);
          if (!p || !imports.includes(p)) continue;
          const i = was.indexOf(p);
          if (i >= 0) { was.splice(i, 1); continue; }
          return `adds an import of \`${spec}\``;
        }
      }
    }
    if (code.length && lang !== 'pkg') {
      const a = lex(after, lang).code, b = lex(before, lang).code;
      for (const tok of code) {
        if (count(tokenRe(tok), a) > count(tokenRe(tok), b)) return `adds \`${tok.replace(/\(\)$/, '')}\``;
      }
    }
  }
  return null;
}

// A package name a rule can ban: "moment", "date-fns", "@scope/pkg", "lodash.debounce". Not a path, a flag or a command line.
function isPkgName(s) {
  return /^(?:@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*$/i.test(s) && !/\.(?:ts|tsx|js|jsx|mjs|cjs|json|md|py|ya?ml|toml|lock|sh|css|html)$/i.test(s);
}
// A code token a rule can ban: `console.log`, `Date.now()`, `eval()`. Not a file name.
function isCodeToken(s) {
  if (!/^\.?[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*(?:\(\))?$/.test(s)) return false;
  if (!/\.|\(\)$/.test(s)) return false;
  // `.env`, `.eslintrc`: a dot file; `.toFixed`, `.map()`: a method
  if (/^\./.test(s) && !/\(\)$/.test(s) && !/[A-Z]/.test(s)) return false;
  return !/\.(?:ts|tsx|js|jsx|mjs|cjs|json|md|py|ya?ml|toml|lock|sh|css|html|txt|env)$/i.test(s.replace(/\(\)$/, ''));
}

module.exports = { langOf, importsIn, hit, isPkgName, isCodeToken, pkgOf };
