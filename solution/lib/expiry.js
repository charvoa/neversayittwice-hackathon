'use strict';
// What the hooks say about rules that end: the plugin retires met rules itself (conditions.sweep) and tells Claude
// once; when the user only *says* it happened and nothing can be checked, Claude is asked to confirm and retire it.
const conditions = require('./conditions');
const store = require('./store');
const lines = require('./lines');

const SWEEP_TTL_MS = 60 * 1000;
const GIT_RE = /(^|[\s;&|(])git\s+(?:-C\s+\S+\s+)?(merge|pull|commit|checkout|switch|branch|tag|rebase|reset|cherry-pick|revert|fetch|rm|mv|restore)\b|\b(?:npm|pnpm|yarn)\s+version\b/;
const SAID_RE = /\b(merged|shipped|released|launched|went live|is live|is out|are out|landed|done with|finished with|deployed)\b/i;

function endedText(ended) {
  if (!ended.length) return null;
  const one = ended.length === 1;
  const head = one ? 'a kept rule ended, so the plugin removed it' : `${ended.length} kept rules ended, so the plugin removed them`;
  // Ten at most (session 22): a hook text over 10,000 characters reaches Claude as a short preview only.
  const shown = ended.slice(0, 10), more = ended.length - shown.length;
  return `never-say-it-twice: ${head} from the project's instructions and recorded ${one ? 'it' : 'them'} in ${store.HISTORY}. ` +
    `Do not follow ${one ? 'it' : 'them'} any more; mention this to the user in one line if it matters for the task:\n` +
    shown.map((e) => `- "${e.rule}" (was in ${e.file}): ${e.why}`).join('\n') +
    (more ? `\n- and ${more} more, listed in ${store.HISTORY}` : '');
}

// Rules the plugin cannot end on its own (decision 5b): Claude asks the person, once per rule.
function askText(asks, st) {
  st.asked = st.asked && typeof st.asked === 'object' ? st.asked : {};
  const fresh = asks.filter((a) => !st.asked[a.id]);
  if (!fresh.length) return null;
  for (const a of fresh) st.asked[a.id] = Date.now();
  return 'never-say-it-twice: the plugin kept these rules because their end cannot be proven; ask the person in one line whether each ' +
    'still applies. If not, run `nsit forget m:<id> --why \'<what they said>\'`; if it does, leave it:\n' +
    fresh.map((a) => `- "${a.rule}" (m:${a.id}, ${a.file}): ${a.why}`).join('\n');
}

function sweep(dir, st, { budgetMs } = {}) {
  st.sweptAt = Date.now();
  try { const m = gitMark(dir); if (m !== null) st.gitMark = m; } catch { /* a cache */ }
  const named = (e) => { const p = lines.parse(e.text || ''); return { ...e, rule: (p && p.rule) || e.visible.replace(/, because[\s\S]*$/, '') }; };
  const asks = [];
  if (!st.sweepCache || typeof st.sweepCache !== 'object' || Array.isArray(st.sweepCache)) st.sweepCache = {};
  const raw = conditions.sweep(dir, { asks, cache: st.sweepCache, budgetMs });
  st.sweepDone = raw.done !== false;
  st.fileEnds = !!raw.fileEnds;
  const ended = raw.map(named);
  return [endedText(ended), askText(asks.map(named), st)].filter(Boolean).join('\n\n') || null;
}

// Right after an edit or a Bash command: only the ends decided by reading files (file_exists, file_contains, ...),
// and only when the last full sweep saw one (or a rule with an end was kept since). No git, no cache.
function sweepFiles(dir, st) {
  if (st.fileEnds !== true) return null;
  const ended = conditions.sweep(dir, { kinds: conditions.FILE_KINDS });
  st.fileEnds = !!ended.fileEnds;
  return ended.length ? endedText(ended.map((e) => { const p = lines.parse(e.text || ''); return { ...e, rule: (p && p.rule) || e.visible.replace(/, because[\s\S]*$/, '') }; })) : null;
}

// What git moved since the last sweep, from a few stats and no git process: the HEAD reflog (every commit, merge,
// checkout, reset), the branch refs folder (a branch made or deleted) and packed-refs. A merge typed in the person's own
// shell (`!git merge …`, another terminal) never reaches a hook, so it used to wait out SWEEP_TTL_MS (the video take).
function gitMark(dir) {
  const fs = require('node:fs'), path = require('node:path');
  let g = path.join(dir, '.git');
  try {
    if (fs.statSync(g).isFile()) {
      const m = fs.readFileSync(g, 'utf8').match(/^gitdir:\s*(.+)$/m);
      if (!m) return null;
      g = path.resolve(dir, m[1].trim());
    }
  } catch { return null; }
  return ['logs/HEAD', 'HEAD', 'refs/heads', 'packed-refs'].map((f) => {
    try { const s = fs.statSync(path.join(g, f)); return `${s.mtimeMs}:${s.size}`; } catch { return '-'; }
  }).join('|');
}

// An unfinished sweep (budget spent) is due at once; so is one after git moved; otherwise a finished one waits SWEEP_TTL_MS.
function sweepIfDue(dir, st, opts) {
  const mark = gitMark(dir);
  const moved = mark !== null && typeof st.gitMark === 'string' && st.gitMark !== mark;
  if (!moved && st.sweepDone !== false && typeof st.sweptAt === 'number' && Date.now() - st.sweptAt < SWEEP_TTL_MS) return null;
  const out = sweep(dir, st, opts);
  if (mark !== null) st.gitMark = mark;
  return out;
}

function words(v) {
  return String(v).toLowerCase().split(/[_\s/.-]+/).filter((w) => w.length >= 2 && !/^(the|and|of|to|is)$/.test(w));
}

// The user says something happened ("we merged the redesign") that matches an active end condition.
function saidEnded(dir, prompt) {
  if (!SAID_RE.test(prompt)) return null;
  const low = prompt.toLowerCase();
  const hits = [];
  for (const e of store.entries(dir)) {
    if (!e.id) continue;
    const ends = conditions.endsOf(e.text);
    if (!ends || ends.kind === 'date_after') continue;
    const w = words(ends.value);
    if (w.length && w.every((x) => new RegExp(`(^|[^a-z0-9])${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`).test(low))) hits.push({ e, ends });
    if (hits.length >= 3) break;
  }
  if (!hits.length) return null;
  return 'never-say-it-twice: the user says something happened that may end a kept rule:\n' +
    hits.map(({ e, ends }) => `- "${lines.visible(e.text).replace(/, because[\s\S]*$/, '')}" (in ${e.file}, ends when ${conditions.describe(ends)}): ` +
      `retire it with \`nsit forget m:${e.id} --why \'<what happened, in your words>\'\``).join('\n') +
    '\nIf it really happened, run that now and tell the user in one line; if not, leave the rule.';
}

// The sweep budget inside hooks that must answer in 150 ms (Node start-up alone is ~50 ms).
const HOOK_BUDGET_MS = 40;

// The end the words give ("until v2 ships" -> released=2; a branch only if it exists here). Used by the remember refusal
// and the prompt-time ask (session 22, strict Haiku J2a #2).
function endsSaid(dir, text) {
  const v = text.match(/\buntil\s+(?:we\s+)?(?:ship|release|publish)\s+v?(\d+(?:\.\d+)*)\b|\buntil\s+v?(\d+(?:\.\d+)*)\s+(?:ships|is\s+(?:out|released|shipped))\b/i);
  if (v) return `released=${v[1] || v[2]}`;
  const b = text.match(/\buntil\s+(?:the\s+)?([\w./-]+)\s+branch\s+(?:is\s+|gets\s+)?merged\b|\buntil\s+(?:branch\s+)?([\w./-]+)\s+(?:is\s+)?merged\b/i);
  const name = b && (b[1] || b[2]);
  if (!name) return null;
  try { return conditions.validate(dir, { kind: 'branch_merged', value: name }).ok ? `branch_merged=${name}` : null; } catch { return null; }
}

module.exports = { endsSaid, sweep, sweepFiles, sweepIfDue, saidEnded, endedText, GIT_RE, SWEEP_TTL_MS, HOOK_BUDGET_MS };
