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

function isDir(dir, p) {
  try { return fs.statSync(path.join(dir, p)).isDirectory(); } catch { return false; }
}
function isFile(dir, p) {
  try { return fs.statSync(path.join(dir, p)).isFile(); } catch { return false; }
}
function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

// The one folder a rule is about ("in src/api, …", "leave src/ui/checkout alone", "src/api code"), as a glob.
// null when the rule names no real folder, several folders, a file outside that folder, or merely points at a file.
function folderScope(dir, text) {
  const t = lines.withoutProv(text).replace(/<!--[\s\S]*?-->/g, '');
  const cands = new Set();
  for (const m of t.matchAll(/`([^`\s]+)`/g)) cands.add(m[1]);
  for (const m of t.matchAll(/(?:^|[\s("'])((?:\.\/)?[A-Za-z_][\w.-]*(?:\/[\w.*-]+)*\/?)(?=$|[\s,.;:)"'])/g)) if (m[1].includes('/')) cands.add(m[1]);
  const dirs = new Set(), files = [];
  for (let c of cands) {
    c = c.replace(/^\.\//, '').replace(/\/\*\*?(\/\*)?$/, '').replace(/\/$/, '').replace(/[.,:;]+$/, '');
    if (!c || c === '.') continue;
    if (isDir(dir, c)) dirs.add(c);
    else if (isFile(dir, c)) files.push(c);
  }
  if (dirs.size !== 1) return null;
  const d = [...dirs][0];
  if (files.some((f) => !f.startsWith(d + '/'))) return null;
  const D = '`?' + esc(d) + '(?:/\\*\\*?)?/?`?';
  const re = new RegExp(`\\b(?:in|under|inside|within|across|for)\\s+(?:the\\s+)?${D}(?=$|[\\s,.;:)])|\\bleave\\s+${D}\\s+alone\\b|${D}\\s+(?:code|files?|folder|directory|module)\\b`, 'i');
  if (files.length && !re.test(t)) return null;
  return re.test(t) ? d + '/**' : null;
}

// A rule about writing a migration ("any CREATE INDEX in a Flyway migration…", "pour les migrations…") names no folder,
// but a project with exactly one migration folder keeps them there (session 22, holdout3 H3-06 Haiku #1). Only when the
// word sits after "in / for / to / when you write / add / les / chaque…", never "the migration from Zod to Valibot".
const MIGRATION_TOPIC = /\b(?:in|for|to|into|within|inside|writ\w*|add\w*|creat\w*)\s+(?:(?:a|an|any|every|each|new|the|all|our|its|their|own|database|db|sql|schema|flyway|liquibase|alembic|django|rails|ecto|knex|prisma)\s+)*migrations?\b|\bmigrations?\s+(?:files?|scripts?)\b|\b(?:les|des|une|un|chaque|toute?s?|nouvelles?)\s+(?:nouvelles?\s+)?migrations?\b|\b(?:fichiers?|index|scripts?|dossiers?)\s+(?:de\s+|d['’])migrations?\b|^\s*(?:[-*]\s+)?(?:new\s+|database\s+|db\s+|sql\s+)?migrations?\s+(?:that|which|must|should|need|always|never|creat\w*|add\w*|run)\b/i;
const SKIP_DIRS = new Set(['node_modules', 'vendor', 'build', 'target', 'dist', 'out', 'deps', '_build', 'venv', 'Pods', 'DerivedData']);
function topicScope(dir, text) {
  const t = lines.withoutProv(String(text || '')).replace(/<!--[\s\S]*?-->/g, '');
  if (!MIGRATION_TOPIC.test(t)) return null;
  const found = [];
  let seen = 0;
  const walk = (rel, depth) => {
    if (depth > 7 || found.length > 1 || seen > 20000) return;
    let ents = [];
    try { ents = fs.readdirSync(path.join(dir, rel), { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      seen++;
      if (!e.isDirectory() || e.name.startsWith('.') || SKIP_DIRS.has(e.name)) continue;
      const r = rel ? rel + '/' + e.name : e.name;
      if (/^(?:migrations?|migrate)$/i.test(e.name)) found.push(r);
      else walk(r, depth + 1);
    }
  };
  walk('', 0);
  return found.length === 1 ? found[0] + '/**' : null;
}

function ruleKey(e) {
  return e.id || require('node:crypto').createHash('sha1').update(e.text).digest('hex').slice(0, 10);
}
function brief(text) {
  return lines.withoutProv(lines.visible(text));
}

// Folder-rule lines whose `paths:` match one project file.
function rulesForFile(dir, rel) {
  const out = [];
  for (const f of ruleFiles(dir)) {
    for (const e of store.fileEntries(dir, f)) {
      if (e.paths && e.paths.some((g) => matches(g, rel))) out.push({ ...e, key: ruleKey(e), brief: brief(e.text) });
    }
  }
  return out;
}

// Lines the plugin kept in the root CLAUDE.md that only apply to one folder (at most `max`), with the glob to move them under.
function misplaced(dir, max = 2) {
  const out = [];
  for (const file of ['CLAUDE.md', 'CLAUDE.local.md']) {
    for (const e of store.fileEntries(dir, file)) {
      let glob = null;
      if (e.id) {
        const p = lines.parse(e.text);
        if (p && !/whole project|everywhere|all code/i.test(p.scope)) glob = folderScope(dir, '`' + p.scope + '` in ' + p.scope) || folderScope(dir, p.rule);
      } // The person's own lines stay where they put them (decision of 4 Dec); `nsit move` still works when asked.
      if (glob) out.push({ ...e, glob });
      if (out.length >= max) return out;
    }
  }
  return out;
}

module.exports = { globToRe, matches, pathsIn, rulesFor, ruleFiles, folderScope, topicScope, rulesForFile, misplaced, ruleKey, brief };
