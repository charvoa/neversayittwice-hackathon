'use strict';
// Retire never-used lines (extension): count, per kept line, the sessions in which something it names came up
// (a command, an edited file or its new text, the person's message, a reminder or refusal for it). After more than
// IDLE new sessions without a use, SessionStart asks Claude to propose retiring it to the person, once.
// Never the person's own lines, never a line with its own end condition, never a line that names nothing (prose):
// for those, "unused" cannot be told from "followed silently". State holds ids and counters only.
const path = require('node:path');
const store = require('./store');
const lines = require('./lines');
const scope = require('./scope');
const SW = require('./shellwrites');

const IDLE = 5;
const MAX_TEXT = 20000;

function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

// What a kept line names: [{word}] (matched in text) and [{glob}] (matched against touched paths), [{kind}] (a task).
function anchorsOf(dir, e) {
  const out = [{ word: 'm:' + e.id }];
  const add = (a) => { if (!out.some((x) => JSON.stringify(x) === JSON.stringify(a))) out.push(a); };
  const p = lines.parse(e.text);
  const rule = p ? p.rule : lines.visible(e.text);
  for (const m of rule.matchAll(/`([^`]+)`/g)) {
    const w = m[1].trim();
    if (w.length < 3) continue;
    if (!/\s/.test(w) && (w.includes('/') || /[*?]/.test(w))) add({ glob: w.replace(/^\.\//, '').replace(/\/$/, '/**') });
    else add({ word: w.toLowerCase() });
  }
  for (const x of scope.pathsIn(rule)) add({ glob: x.replace(/^\.\//, '').replace(/\/$/, '/**') });
  try {
    const m = require('./guard').matchersOf(e, dir);
    for (const ws of m.bash) add({ word: ws.join(' ').toLowerCase() });
    for (const g of m.paths) add({ glob: g });
    for (const x of m.imports.concat(m.code)) if (x.length >= 3) add({ word: x.toLowerCase().replace(/\(\)$/, '') });
  } catch { /* no matchers */ }
  try {
    const T = require('./tasks');
    for (const k of new Set([...T.kindsOf(e.text), ...T.triggersOf(e).kinds])) add({ kind: k });
    const t = T.triggersOf(e);
    for (const ws of t.bash) add({ word: ws.join(' ').toLowerCase() });
    for (const g of t.paths) add({ glob: g });
  } catch { /* no task */ }
  for (const g of e.paths || []) add({ glob: g });
  return out;
}

function measurable(anchors) {
  return anchors.some((a) => !(a.word && /^m:/.test(a.word)));
}

function wordHit(word, text) {
  return new RegExp('(?<![A-Za-z0-9])' + esc(word).replace(/\s+/g, '\\s+') + '(?![A-Za-z0-9])', 'i').test(text);
}

// The text and paths one hook input brings up.
function seen(dir, input) {
  const ti = input.tool_input || {};
  const texts = [], paths = [];
  if (typeof input.prompt === 'string') texts.push(input.prompt);
  if (input.tool_name === 'Bash') {
    const cmd = String(ti.command || '');
    texts.push(cmd);
    try { for (const t of SW.writeTargets(cmd)) paths.push(t); } catch { /* no targets */ }
    for (const p of scope.pathsIn(cmd)) paths.push(p);
  }
  const file = ti.file_path || ti.notebook_path;
  if (file) {
    const rel = require('./moment').relOf(dir, file);
    if (rel && !rel.startsWith('..')) { paths.push(rel); texts.push(rel); }
    if (ti.new_string) texts.push(String(ti.new_string));
    if (ti.content) texts.push(String(ti.content));
    if (ti.new_source) texts.push(String(ti.new_source));
    for (const x of Array.isArray(ti.edits) ? ti.edits : []) texts.push(String(x.new_string || ''));
  }
  for (const p of scope.pathsIn(String(input.prompt || ''))) paths.push(p);
  let task = null;
  try { task = input.tool_name ? require('./tasks').taskOfTool(dir, input) : null; } catch { task = null; }
  return { text: texts.join('\n').slice(0, MAX_TEXT), paths: paths.map((p) => p.replace(/^\.\//, '')), task };
}

function kept(dir) {
  return store.entries(dir).filter((e) => e.id);
}

// Note a use of every kept line this input brings up. Returns true when state changed (the caller saves it).
function mark(dir, st, input) {
  const cur = Number(st.sessions) || 0;
  if (!cur) return false;
  const s = seen(dir, input);
  if (!s.text && !s.paths.length && !s.task) return false;
  st.usage = st.usage && typeof st.usage === 'object' ? st.usage : {};
  let changed = false;
  for (const e of kept(dir)) {
    const u = st.usage[e.id];
    if (u && u.last === cur) continue;
    const hit = anchorsOf(dir, e).some((a) => (a.word && wordHit(a.word, s.text)) || (a.glob && s.paths.some((p) => scope.matches(a.glob, p))) || (a.kind && s.task && s.task.kind === a.kind));
    if (!hit) continue;
    st.usage[e.id] = { ...(u || {}), last: cur, n: ((u && u.n) || 0) + 1 };
    changed = true;
  }
  return changed;
}

// SessionStart: count a new session (not resume/compact); give lines seen for the first time a starting point;
// drop counters of lines that are gone; return the one-time proposal text, or null.
function sessionStart(dir, st, source) {
  if (source === 'resume' || source === 'compact') return null;
  st.sessions = (Number(st.sessions) || 0) + 1;
  const cur = st.sessions;
  st.usage = st.usage && typeof st.usage === 'object' ? st.usage : {};
  const ids = new Set();
  const idle = [];
  for (const e of kept(dir)) {
    ids.add(e.id);
    const u = st.usage[e.id];
    if (!u) { st.usage[e.id] = { since: cur, n: 0 }; continue; }
    if (u.asked || cur - (u.last || u.since || cur) <= IDLE) continue;
    if (/<!--(?:(?!-->)[\s\S])*\bends:/.test(e.text)) continue;
    if (!measurable(anchorsOf(dir, e))) continue;
    idle.push(e);
  }
  for (const k of Object.keys(st.usage)) if (!ids.has(k)) delete st.usage[k];
  const pick = idle.slice(0, 3);
  if (!pick.length) return null;
  for (const e of pick) st.usage[e.id].asked = true;
  return 'never-say-it-twice: these kept lines have not come up in the last ' + IDLE + ' sessions (nothing they name was run, edited or mentioned). ' +
    'At a natural moment, ask the person once whether each still applies; do not retire anything on your own. ' +
    'If they say it no longer applies, run `nsit forget m:<id> --why \'<their reason>\'`; if they want to keep it, keep it (it is not asked again):\n' +
    pick.map((e) => `- m:${e.id} (${e.file}:${e.line}): ${scope.brief(e.text)} → \`nsit forget m:${e.id} --why '…'\``).join('\n');
}

module.exports = { anchorsOf, mark, sessionStart, seen, IDLE };
