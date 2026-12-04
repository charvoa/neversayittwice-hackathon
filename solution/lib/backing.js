'use strict';
// Back a rule with a check (extension): when a kept import or code ban could also live in a linter the project already
// has (ESLint, Biome, Ruff), Claude offers it to the person, once per line. The plugin writes no code: it says where
// and what; Claude adds it only if the person agrees. Kept lines only; command and path rules have no standard lint.
const fs = require('node:fs');
const path = require('node:path');
const store = require('./store');
const scope = require('./scope');

const ESLINT_FILES = ['eslint.config.js', 'eslint.config.mjs', 'eslint.config.cjs', 'eslint.config.ts', 'eslint.config.mts', 'eslint.config.cts',
  '.eslintrc', '.eslintrc.js', '.eslintrc.cjs', '.eslintrc.json', '.eslintrc.yml', '.eslintrc.yaml'];

function read(dir, f) {
  try { const s = fs.statSync(path.join(dir, f)); if (!s.isFile() || s.size > 512 * 1024) return null; return fs.readFileSync(path.join(dir, f), 'utf8'); } catch { return null; }
}

// The linters configured at the project root: [{ kind, file, text }].
function linters(dir) {
  const out = [];
  for (const f of ESLINT_FILES) { const t = read(dir, f); if (t != null) { out.push({ kind: 'eslint', file: f, text: t }); break; } }
  if (!out.length) {
    const pkg = read(dir, 'package.json');
    try { if (pkg && JSON.parse(pkg).eslintConfig) out.push({ kind: 'eslint', file: 'package.json', text: pkg, where: '"eslintConfig"' }); } catch { /* not JSON */ }
  }
  for (const f of ['biome.json', 'biome.jsonc']) { const t = read(dir, f); if (t != null) { out.push({ kind: 'biome', file: f, text: t }); break; } }
  for (const f of ['ruff.toml', '.ruff.toml']) { const t = read(dir, f); if (t != null) { out.push({ kind: 'ruff', file: f, text: t }); break; } }
  if (!out.some((l) => l.kind === 'ruff')) {
    const py = read(dir, 'pyproject.toml');
    if (py && /^\[tool\.ruff\b/m.test(py)) out.push({ kind: 'ruff', file: 'pyproject.toml', text: py, where: '[tool.ruff]' });
  }
  return out;
}

function q(s) { return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"'); }
function msgOf(e) { const b = scope.brief(e.text).replace(/`/g, ''); return (b.length > 110 ? b.slice(0, 107) + '…' : b) + ` (kept m:${e.id})`; }
function mentions(text, name) { return new RegExp(`["'\`]${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'\`/]`).test(text); }

// Is the name a Python thing here (rather than a JS one)?
function pythonish(dir, name) {
  const py = read(dir, 'pyproject.toml') || read(dir, 'requirements.txt') || '';
  return new RegExp(`\\b${name.split('.')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(py);
}

// The snippet that would carry one kept line's bans in one linter, or null when it cannot (or already does).
function snippet(dir, l, e, imports, code) {
  const msg = q(msgOf(e));
  const names = imports.filter((x) => !mentions(l.text, x));
  const toks = code.filter((x) => !mentions(l.text, x.replace(/\(\)$/, '')) && !mentions(l.text, x.replace(/\(\)$/, '').split('.').pop()));
  if (l.kind === 'eslint') {
    const parts = [];
    if (names.length) parts.push(`"no-restricted-imports": ["error", { paths: [${names.map((n) => `{ name: "${q(n)}", message: "${msg}" }`).join(', ')}] }]`);
    const props = toks.filter((t) => /\./.test(t)).map((t) => { const s = t.replace(/\(\)$/, '').split('.'); return `{ object: "${q(s.slice(0, -1).join('.'))}", property: "${q(s[s.length - 1])}", message: "${msg}" }`; });
    if (props.length) parts.push(`"no-restricted-properties": ["error", ${props.join(', ')}]`);
    const calls = toks.filter((t) => !/\./.test(t)).map((t) => `{ selector: "CallExpression[callee.name='${q(t.replace(/\(\)$/, ''))}']", message: "${msg}" }`);
    if (calls.length) parts.push(`"no-restricted-syntax": ["error", ${calls.join(', ')}]`);
    return parts.length ? { where: `${l.file}${l.where ? ' (' + l.where + ')' : ''}, in the rules`, code: parts.join(', ') } : null;
  }
  if (l.kind === 'biome') {
    if (!names.length) return null;
    return { where: `${l.file}, under linter.rules.style`, code: `"noRestrictedImports": { "level": "error", "options": { "paths": { ${names.map((n) => `"${q(n)}": "${msg}"`).join(', ')} } } }` };
  }
  if (l.kind === 'ruff') {
    const banned = [...names, ...toks.map((t) => t.replace(/\(\)$/, ''))];
    if (!banned.length) return null;
    const head = l.file === 'pyproject.toml' ? '[tool.ruff.lint.flake8-tidy-imports.banned-api]' : '[lint.flake8-tidy-imports.banned-api]';
    return { where: `${l.file} (and add "TID251" to the selected rules)`, code: `${head} ${banned.map((n) => `"${q(n)}".msg = "${msg}"`).join(' ')}` };
  }
  return null;
}

function offerFor(dir, e, ls) {
  let m;
  try { m = require('./guard').matchersOf(e, dir); } catch { return null; }
  if (!m.imports.length && !m.code.length) return null;
  const py = [...m.imports, ...m.code].some((x) => pythonish(dir, x));
  const order = ls.slice().sort((a, b) => Number(py ? b.kind === 'ruff' : b.kind !== 'ruff') - Number(py ? a.kind === 'ruff' : a.kind !== 'ruff'));
  for (const l of order) {
    const s = snippet(dir, l, e, m.imports, m.code);
    if (s) return { e, l, s };
  }
  return null;
}

const NAME = { eslint: 'ESLint', biome: 'Biome', ruff: 'Ruff' };

// Offers for up to `max` kept lines not offered yet; marks them offered. Text or null.
function offers(dir, st, max = 2) {
  const ls = linters(dir);
  if (!ls.length) return null;
  st.backed = st.backed && typeof st.backed === 'object' ? st.backed : {};
  const out = [];
  for (const e of store.entries(dir)) {
    if (!e.id || st.backed[e.id]) continue;
    const o = offerFor(dir, e, ls);
    if (!o) continue;
    out.push(o);
    st.backed[e.id] = true;
    if (out.length >= max) break;
  }
  if (!out.length) return null;
  return 'never-say-it-twice: the project already has a linter that could check ' + (out.length > 1 ? 'these kept rules' : 'this kept rule') +
    ' for everyone (in CI and editors, not only for Claude). Offer it to the person in one line; add it only if they agree ' +
    '(the plugin writes no code; adapt the snippet to the config\'s style):\n' +
    out.map((o) => `- m:${o.e.id} → ${NAME[o.l.kind]}, ${o.s.where}: \`${o.s.code}\``).join('\n');
}

module.exports = { linters, offers, snippet };
