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
  // Python formatters, linters, import sorters: ruff does all three, so it is in each (session 21, holdout3 H3-09).
  ['ruff', 'black', 'autopep8', 'yapf'],
  ['ruff', 'flake8', 'pylint', 'pyflakes', 'pycodestyle'],
  ['ruff', 'isort'],
];
// A tool may be in several families; two tools are alternatives when they share one (black and flake8 do not).
const FAMILY_OF = new Map();
FAMILIES.forEach((f, i) => f.forEach((t) => FAMILY_OF.set(t, [...(FAMILY_OF.get(t) || []), i])));
const sameFamily = (x, y) => { const a = FAMILY_OF.get(x), b = FAMILY_OF.get(y); return !!(a && b && a.some((i) => b.includes(i))); };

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

const NEG_RE = /(?:\bnot|\binstead of|\brather than|\bnever(?: use| run)?|\bno|\bdon't use|\bdo not use|\bavoid|\bpas)\s+(`[^`]+`|[a-z0-9@.\-_]+)/g;
const TRAIL_RE = /((?:`[^`]+`|[a-z0-9@.\-_]+)(?:\s*(?:,|\band\b|&|\bor\b)\s*(?:`[^`]+`|[a-z0-9@.\-_]+))*)\s+(?:(?:are|is|were|was|have been|has been|got)\s+)?(?:no longer (?:used|needed)|not used(?: any ?more)?|removed|gone|dropped|replaced|deprecated|retired)\b/g;
// What a rule rules out: single words ("not npm"), or a whole backticked command ("never run `prisma migrate reset`"),
// which rules out that command only, not every use of the tool.
function negated(text) {
  const s = visible(String(text)).toLowerCase();
  const out = new Set(), phrases = new Set(), heads = new Set();
  let m;
  NEG_RE.lastIndex = 0;
  while ((m = NEG_RE.exec(s))) {
    const v = m[1].replace(/^`|`$/g, '').trim().replace(/[.,]+$/, '');
    if (/\s/.test(v)) { phrases.add(v); heads.add(v.split(/\s+/)[0]); } else if (v) out.add(v);
  }
  // Trailing negation (session 22, holdout3 H3-09): "black and flake8 are no longer used", "flake8 was removed",
  // "black, flake8 dropped". Only words that name a known tool family count, so "it is used by CI" rules nothing out.
  TRAIL_RE.lastIndex = 0;
  while ((m = TRAIL_RE.exec(s))) {
    for (const w of m[1].split(/\s*(?:,|\band\b|&|\bor\b)\s*/)) {
      const v = w.replace(/^`|`$/g, '').trim();
      if (v && FAMILY_OF.has(v)) out.add(v);
    }
  }
  return Object.assign(out, { phrases, heads });
}

function tools(text) {
  const neg = negated(text);
  const pos = new Set();
  for (const t of tokens(text)) if (FAMILY_OF.has(t) && !neg.has(t) && !neg.heads.has(t)) pos.add(t);
  return { pos, neg };
}

// Polarity: the rule itself says "never / do not / avoid …" (in its first words), as opposed to "always / do …".
function negativeRule(text) {
  return /^\W*(?:\S+\s+){0,2}?(?:never|not|don'?t|do not|does not|must not|mustn'?t|should not|shouldn'?t|no longer|avoid|stop)\b/i.test(ruleOnly(text));
}

// Where a rule applies, from its words ("in packages/legacy", "Go files", "`*.ts` files", "applies to src/api/**")
// and from the file it sits in (a package's own CLAUDE.md, a rule file's paths:).
const TYPE_ALIAS = { yml: 'yaml', py: 'python', ts: 'typescript', js: 'javascript', md: 'markdown', sh: 'shell', rs: 'rust', rb: 'ruby', golang: 'go', kt: 'kotlin' };
const TYPE_WORD = /\b(go|golang|yaml|yml|python|py|typescript|ts|tsx|javascript|js|jsx|css|scss|json|markdown|md|sql|shell|sh|rust|rs|ruby|rb|java|kotlin|kt|swift|html|vue|svelte|terraform|proto)\s+(?:files?|code|sources?)\b|`?\*\.([a-z0-9]+)`?|\b(makefiles?|dockerfiles?)\b/gi;
const IN_DIR = /\b(?:in|under|inside|within|for|across)\s+(?:the\s+)?`?((?:\.\/)?[\w@.-]+(?:\/[\w@.*-]+)*\/?)`?/gi;
function base(glob) {
  return String(glob).replace(/^\.\//, '').replace(/\/?\*.*$/, '').replace(/\/$/, '');
}
function scopeOf(text, entry) {
  const v = visible(String(text));
  const dirs = new Set(), types = new Set();
  for (const m of ruleOnly(v).matchAll(IN_DIR)) if (m[1].includes('/')) dirs.add(base(m[1]));
  const ap = /applies to ([^)]+)\)\s*$/i.exec(v);
  if (ap && !/whole project|everywhere|all code/i.test(ap[1])) for (const g of ap[1].split(',')) if (g.includes('/')) dirs.add(base(g.trim()));
  for (const m of ruleOnly(v).matchAll(TYPE_WORD)) {
    const t = (m[1] || m[2] || m[3]).toLowerCase().replace(/s$/, (x) => (/(makefile|dockerfile)s$/.test((m[3] || '').toLowerCase()) ? '' : x));
    types.add(TYPE_ALIAS[t] || t);
  }
  if (entry) for (const d of fileScope(entry)) dirs.add(d);
  return { dirs, types };
}
function fileScope(entry) {
  if (!entry || !entry.file) return [];
  const f = String(entry.file);
  if (Array.isArray(entry.paths) && entry.paths.length) return entry.paths.map(base).filter(Boolean);
  const m = /^(.+)\/CLAUDE(?:\.local)?\.md$/.exec(f);
  return m && !f.startsWith('.claude/') ? [m[1]] : [];
}
function sameSet(a, b, related) {
  if (!a.size && !b.size) return true;
  if (!a.size || !b.size) return false;
  for (const x of a) for (const y of b) if (related(x, y)) return true;
  return false;
}
const under = (x, y) => x === y || x.startsWith(y + '/') || y.startsWith(x + '/');
function sameScope(A, B) {
  return sameSet(A.dirs, B.dirs, under) && sameSet(A.types, B.types, (x, y) => x === y);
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

// Per-line features are pure functions of the text: cache them (conflicts compares every pair).
const CACHE = new Map();
function cached(kind, text, fn) {
  const k = kind + '\u0000' + text;
  let v = CACHE.get(k);
  if (v === undefined) {
    if (CACHE.size > 5000) CACHE.clear();
    v = fn(text);
    CACHE.set(k, v);
  }
  return v;
}

// What a line says to use, beyond the known families (audit B-4): "use lodash for …", "prefer `x`", "always import y".
// A word a rule names as a kind of thing ("default exports", "plain objects") is not a tool.
const NOT_TOOL = new Set([...STOP, 'default', 'raw', 'plain', 'named', 'global', 'local', 'relative', 'absolute', 'inline', 'single', 'double',
  'strict', 'small', 'short', 'long', 'one', 'two', 'semantic', 'conventional', 'typed', 'explicit', 'implicit', 'async', 'sync', 'early',
  'descriptive', 'feature', 'separate', 'shared', 'existing', 'native', 'custom', 'environment', 'snake_case', 'camelcase', 'kebab-case']);
const USE_RE = /\b(?:use|uses|using|prefer|prefers|go with|switch to|stick to|stick with|import|imports|install|add)\s+(?:the\s+)?(`[^`]+`|[a-z0-9@][\w@./-]*)/g;
const BAN_RE = /\b(?:never (?:use|import|install|add|call)|(?:don'?t|do not|must not|should not|shouldn'?t) (?:use|import|install|add|call)|avoid(?: using)?|instead of|rather than|no longer use)\s+(?:the\s+)?(`[^`]+`|[a-z0-9@][\w@./-]*)/g;
const AFTER_OK = /^(?:$|[\s]*[.,;:)!?]|\s+(?:for|in|to|when|with|instead|everywhere|because|here|there|only|directly|anywhere|again|and|or|across|since|unless|if|on|at|from|as|throughout)\b)/;
// An instruction, not a description: the verb opens its sentence ("Use x", "Always use x", "Never use x", "…; avoid x"),
// or "instead of / rather than" follows such a verb in the same sentence.
const LEAD_OK = /^(?:[-*+]|\d+[.)])?\s*(?:\*\*[^*]*\*\*:?\s*)?(?:(?:always|please|just|then|so|and|but|also|only|instead,?|rather,?|in new code,?|for new code,?)\s+)*$/;
function imperative(s, i) {
  const start = Math.max(s.lastIndexOf('. ', i), s.lastIndexOf('; ', i), s.lastIndexOf(': ', i), s.lastIndexOf('\n', i), s.lastIndexOf(' — ', i));
  const lead = s.slice(start < 0 ? 0 : start + 2, i).trim();
  if (LEAD_OK.test(lead)) return true;
  return /^(?:[-*+]\s*)?(?:always\s+)?(?:use|prefer|import|install|call|go with|switch to|stick to|stick with)\b/.test(lead) || /^(?:[-*+]\s*)?(?:never|don'?t|do not|avoid)\b/.test(lead) && /^(?:instead of|rather than)/.test(s.slice(i));
}
function bans(text) {
  const s = visible(ruleOnly(String(text))).toLowerCase();
  const out = new Set();
  for (const m of s.matchAll(BAN_RE)) {
    if (!imperative(s, m.index)) continue;
    const v = m[1].replace(/^`|`$/g, '').trim().replace(/[.,;:]+$/, '');
    if (!m[1].startsWith('`') && !AFTER_OK.test(s.slice(m.index + m[0].length))) continue;
    if (v.length > 2 && !NOT_TOOL.has(v)) out.add(v);
  }
  return out;
}
const NEG_LEAD = /\b(?:never|not|no|don'?t|do not|avoid|instead of|rather than|stop)\b[^.;,]*$/;
function uses(text) {
  const s = visible(ruleOnly(String(text))).toLowerCase();
  const out = new Set();
  for (const m of s.matchAll(USE_RE)) {
    if (NEG_LEAD.test(s.slice(Math.max(0, m.index - 40), m.index)) || !imperative(s, m.index)) continue;
    const v = m[1].replace(/^`|`$/g, '').trim().replace(/[.,;:]+$/, '');
    if (!m[1].startsWith('`') && !AFTER_OK.test(s.slice(m.index + m[0].length))) continue;
    if (v.length > 2 && !NOT_TOOL.has(v)) out.add(v);
  }
  return out;
}

function contradiction(newText, oldText) {
  const A = cached('tools', newText, tools), B = cached('tools', oldText, tools);
  // The text minus what it rules out itself ("not npm test"), so a shared ban never reads as a use.
  const positive = (t) => visible(String(t)).toLowerCase().replace(NEG_RE, ' ');
  const bLow = positive(oldText), aLow = positive(newText);
  for (const t of A.neg) if (B.pos.has(t)) return { kind: 'contradiction', score: 1, why: `the new rule rules out ${t}, this line uses it` };
  for (const t of B.neg) if (A.pos.has(t)) return { kind: 'contradiction', score: 1, why: `this line rules out ${t}, the new rule uses it` };
  const has = (txt, ph) => new RegExp('(^|[^a-z0-9@._/-])' + ph.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9_-])').test(txt);
  for (const ph of A.neg.phrases) if (has(bLow, ph) && !B.neg.phrases.has(ph)) return { kind: 'contradiction', score: 1, why: `the new rule rules out \`${ph}\`, this line uses it` };
  for (const ph of B.neg.phrases) if (has(aLow, ph) && !A.neg.phrases.has(ph)) return { kind: 'contradiction', score: 1, why: `this line rules out \`${ph}\`, the new rule uses it` };
  const uA = cached('uses', newText, uses), uB = cached('uses', oldText, uses);
  const bA = cached('bans', newText, bans), bB = cached('bans', oldText, bans);
  for (const t of bA) if (uB.has(t) && !uA.has(t) && !bB.has(t)) return { kind: 'contradiction', score: 1, why: `the new rule rules out ${t}, this line says to use it` };
  for (const t of bB) if (uA.has(t) && !uB.has(t) && !bA.has(t)) return { kind: 'contradiction', score: 1, why: `this line rules out ${t}, the new rule says to use it` };
  for (const x of A.pos) for (const y of B.pos) {
    if (x !== y && sameFamily(x, y) && !A.pos.has(y) && !B.pos.has(x)) {
      return { kind: 'contradiction', score: 0.9, why: `${x} (new) vs ${y} (this line)` };
    }
  }
  return null;
}

// compare(newText, oldText, newEntry?, oldEntry?) -> null | {kind: contradiction|duplicate|related, score, why}
// A contradiction needs the same scope: a rule for one folder or one file type is an exception, not a clash.
function compare(newText, oldText, newEntry, oldEntry) {
  const sc = (t, e) => { const s = cached('scope', t, (x) => scopeOf(x)); const f = fileScope(e); return f.length ? { dirs: new Set([...s.dirs, ...f]), types: s.types } : s; };
  const scoped = sameScope(sc(newText, newEntry), sc(oldText, oldEntry));
  const c = contradiction(newText, oldText);
  if (c && scoped) return c;
  const ov = jaccard(cached('content', newText, (x) => content(ruleOnly(x))), cached('content', oldText, (x) => content(ruleOnly(x))));
  if (ov && ov.inter >= 2 && (ov.j >= 0.6 || ov.c >= 0.8)) {
    if (cached('neg', newText, negativeRule) !== cached('neg', oldText, negativeRule)) {
      if (scoped) return { kind: 'contradiction', score: ov.j, why: 'one says to do it, the other says not to' };
      return { kind: 'related', score: ov.j, why: 'opposite wording for another scope' };
    }
    return { kind: 'duplicate', score: ov.j, why: 'same wording' };
  }
  if (c) return { kind: 'related', score: 0.5, why: `${c.why}, but for another scope` };
  const an = cached('anchors', newText, anchors), bn = cached('anchors', oldText, anchors);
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
    if (!FAMILY_OF.has(t)) continue;
    for (const x of A.pos) if (sameFamily(x, t) && B.pos.has(x)) return { kind: 'duplicate', score: 0.8, why: `both settle the ${x} choice: make one line hold it` };
  }
  return null;
}

const ORDER = { contradiction: 0, duplicate: 1, related: 2 };
// newEntry: where the new line would go ({ file, paths }), so a folder rule is compared with lines of its own scope
// (audit B-3): an exception for one folder is not a contradiction of the project rule.
function rank(text, entries, newEntry = null) {
  const out = [];
  for (const e of entries) {
    let r = compare(text, e.text, newEntry, e);
    if ((!r || r.kind === 'related') && (!newEntry || sameSet(new Set(fileScope(newEntry)), new Set(fileScope(e)), under))) r = covers(text, e.text) || r;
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
      const fa = fileScope(entries[i]), fb = fileScope(entries[j]);
      if ((fa.length || fb.length) && !sameSet(new Set(fa), new Set(fb), under)) continue; // a package's own file overrides, it does not clash
      const r = compare(entries[i].text, entries[j].text, entries[i], entries[j]);
      if (r && r.kind !== 'related') out.push({ a: entries[i], b: entries[j], kind: r.kind, why: r.why });
    }
  }
  return out;
}

module.exports = { compare, rank, conflicts, tokens, content, anchors };
