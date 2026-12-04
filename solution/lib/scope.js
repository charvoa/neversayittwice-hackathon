'use strict';
// Folder-scoped rules: glob matching, and finding the rules that apply to the paths a prompt names.
const fs = require('node:fs');
const path = require('node:path');
const store = require('./store');
const lines = require('./lines');

function globToRe(glob) {
  let s = '';
  const g = glob.replace(/^\.\//, '');
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*' && g[i + 1] === '*') {
      if (g[i + 2] === '/') { s += '(?:.*/)?'; i += 2; } else { s += '.*'; i += 1; }
    } else if (c === '*') s += '[^/]*';
    else if (c === '?') s += '[^/]';
    else s += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp('^' + s + '$');
}

function matches(glob, p) {
  p = p.replace(/^\.\//, '');
  const re = globToRe(glob);
  return re.test(p) || re.test(p.replace(/\/$/, '') + '/x');
}

function ruleFiles(dir) {
  const out = [];
  const go = (d) => {
    let list;
    try { list = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of list) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) go(p);
      else if (e.name.endsWith('.md')) out.push(path.relative(dir, p).split(path.sep).join('/'));
    }
  };
  go(path.join(dir, '.claude', 'rules'));
  return out;
}

function pathsIn(text) {
  const out = new Set();
  for (const m of String(text).matchAll(/(?:^|[\s`'"(])((?:\.\/)?[\w@.-]+(?:\/[\w@.*-]+)+\/?)/g)) out.add(m[1].replace(/[.,:;]+$/, ''));
  return [...out];
}

// Scoped rule lines (with an id) that apply to any path named in the text. At most `max`.
function rulesFor(dir, text, max = 2) {
  const ps = pathsIn(text);
  if (!ps.length) return [];
  const out = [];
  for (const f of ruleFiles(dir)) {
    for (const e of store.fileEntries(dir, f)) {
      if (!e.paths || !e.id) continue;
      const hit = ps.find((p) => e.paths.some((g) => matches(g, p)));
      if (hit) out.push({ ...e, hit, visible: lines.visible(e.text) });
      if (out.length >= max) return out;
    }
  }
  return out;
}

module.exports = { globToRe, matches, pathsIn, rulesFor, ruleFiles };
