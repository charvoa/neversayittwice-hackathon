'use strict';
// Is a new rule the same as, or the opposite of, a line already in an instruction file?
// Three signals, no model: tools of the same family (npm vs pnpm), negation ("X not Y"), and word overlap.
const { visible } = require('./lines');

const FAMILIES = [
  ['npm', 'pnpm', 'yarn', 'bun'],
  ['jest', 'vitest', 'mocha', 'ava', 'jasmine'],
  ['moment', 'date-fns', 'dayjs', 'luxon'],
  ['zod', 'yup', 'joi', 'valibot', 'ajv', 'superstruct'],
  ['axios', 'got', 'ky', 'superagent', 'node-fetch'],
  ['eslint', 'biome', 'oxlint', 'tslint'],
  ['prettier', 'dprint'],
  ['webpack', 'vite', 'rollup', 'esbuild', 'parcel', 'turbopack'],
  ['mysql', 'postgres', 'postgresql', 'sqlite', 'mongodb'],
  ['prisma', 'drizzle', 'typeorm', 'sequelize', 'knex'],
  ['tabs', 'spaces'],
  ['pip', 'poetry', 'uv', 'pipenv', 'conda'],
  ['redux', 'zustand', 'mobx', 'jotai', 'recoil'],
];
const FAMILY_OF = new Map();
FAMILIES.forEach((f, i) => f.forEach((t) => FAMILY_OF.set(t, i)));

const STOP = new Set(('a an the and or but of to in on at for with by from as is are be been was were it its this that these those we our you your ' +
  'use uses used using always never not no do does don\'t should must can will would from now then than when which who what all any every ' +
  'via into here there project file files code because so also only just like same new run runs').split(' '));

function tokens(text) {
  return visible(String(text)).toLowerCase()
    .replace(/'s\b/g, '')
    .split(/[^a-z0-9@\-_.:/,€£$]+/)
    .map((t) => t.replace(/^[.:,\-_/]+|[.:,\-_/]+$/g, ''))
    .filter(Boolean);
}

function stem(t) {
  if (t.length > 4 && t.endsWith('ies')) return t.slice(0, -3) + 'y';
  if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) return t.slice(0, -1);
  return t;
}

function content(text) {
  return new Set(tokens(text).filter((t) => !STOP.has(t) && t.length > 1).map(stem));
}

const NEG_RE = /(?:\bnot|\binstead of|\brather than|\bnever(?: use| run)?|\bno|\bdon't use|\bdo not use|\bavoid|\bpas)\s+`?([a-z0-9@.\-_]+)/g;
function negated(text) {
  const s = visible(String(text)).toLowerCase();
  const out = new Set();
  let m;
  NEG_RE.lastIndex = 0;
  while ((m = NEG_RE.exec(s))) out.add(m[1].replace(/[.,]+$/, ''));
  return out;
}

function tools(text) {
  const neg = negated(text);
  const pos = new Set();
  for (const t of tokens(text)) if (FAMILY_OF.has(t) && !neg.has(t)) pos.add(t);
  return { pos, neg };
}

function anchors(text) {
  const s = visible(String(text));
  const out = new Set();
  for (const m of s.matchAll(/`([^`]+)`/g)) out.add(m[1].trim().toLowerCase());
  for (const m of s.matchAll(/(?:^|\s)((?:[\w.-]+\/)+[\w.*-]+)/g)) out.add(m[1].toLowerCase());
  return out;
}

function ruleOnly(text) {
  const v = visible(String(text));
  const i = v.indexOf(', because ');
  return i > 0 ? v.slice(0, i) : v.replace(/\s*\([^)]*\)\s*$/, '');
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return { j: inter / (a.size + b.size - inter), c: inter / Math.min(a.size, b.size), inter };
}

// compare(newText, oldText) -> null | {kind: contradiction|duplicate|related, score, why}
function compare(newText, oldText) {
  const A = tools(newText), B = tools(oldText);
  for (const t of A.neg) if (B.pos.has(t)) return { kind: 'contradiction', score: 1, why: `the new rule rules out ${t}, this line uses it` };
  for (const t of B.neg) if (A.pos.has(t)) return { kind: 'contradiction', score: 1, why: `this line rules out ${t}, the new rule uses it` };
  for (const x of A.pos) for (const y of B.pos) {
    if (x !== y && FAMILY_OF.get(x) === FAMILY_OF.get(y) && !A.pos.has(y) && !B.pos.has(x)) {
      return { kind: 'contradiction', score: 0.9, why: `${x} (new) vs ${y} (this line)` };
    }
  }
  const ov = jaccard(content(ruleOnly(newText)), content(ruleOnly(oldText)));
  if (ov && ov.inter >= 2 && (ov.j >= 0.6 || ov.c >= 0.8)) return { kind: 'duplicate', score: ov.j, why: 'same wording' };
  const an = anchors(newText), bn = anchors(oldText);
  const shared = [...an].filter((x) => bn.has(x));
  if (shared.length) return { kind: 'related', score: 0.5, why: `both mention ${shared[0]}` };
  if (ov && ov.inter >= 2 && ov.j >= 0.3) return { kind: 'related', score: ov.j, why: 'overlapping words' };
  return null;
}

// A new rule that settles a tool choice ("pnpm, never npm") covers an older line that already uses that tool:
// one line should hold the choice. Only for a new rule (similar/remember), never for lint's pairs.
function covers(newText, oldText) {
  const A = tools(newText), B = tools(oldText);
  for (const t of A.neg) {
    const fam = FAMILY_OF.get(t);
    if (fam == null) continue;
    for (const x of A.pos) if (FAMILY_OF.get(x) === fam && B.pos.has(x)) return { kind: 'duplicate', score: 0.8, why: `both settle the ${x} choice: make one line hold it` };
  }
  return null;
}

const ORDER = { contradiction: 0, duplicate: 1, related: 2 };
function rank(text, entries) {
  const out = [];
  for (const e of entries) {
    let r = compare(text, e.text);
    if (!r || r.kind === 'related') r = covers(text, e.text) || r;
    if (r) out.push({ ...e, ...r });
  }
  return out.sort((a, b) => ORDER[a.kind] - ORDER[b.kind] || b.score - a.score);
}

// Pairs of lines that contradict or repeat each other, across every instruction file.
// Pairwise, so bounded: past MAX_PAIRS comparisons the rest is not checked (a hook must finish inside its timeout).
const MAX_PAIRS = 200000;
function conflicts(entries, maxPairs = MAX_PAIRS) {
  const out = [];
  let pairs = 0;
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      if (++pairs > maxPairs) return out;
      const r = compare(entries[i].text, entries[j].text);
      if (r && r.kind !== 'related') out.push({ a: entries[i], b: entries[j], kind: r.kind, why: r.why });
    }
  }
  return out;
}

module.exports = { compare, rank, conflicts, tokens, content, anchors };
