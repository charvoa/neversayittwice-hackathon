'use strict';
// One kept rule = one markdown line, the same in every file:
//   - <rule>, because <reason>. (<role>, <date>, <situation>[, at commit <sha>]; applies to <scope>[; ends when <text>]) <!-- m:<id>[ ends:<kind>=<value>] -->
// The trailing comment carries the stable id and the machine-readable end condition, so the project file is
// enough on its own (private state may vanish on a fresh machine).
const crypto = require('node:crypto');

const REQUIRED = ['rule', 'because', 'role', 'date', 'situation', 'scope'];

function clean(s) {
  return String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
}
function stripEnd(s) {
  return clean(s).replace(/[.;,\s]+$/, '');
}
function stripBecause(s) {
  return stripEnd(stripEnd(s).replace(/\s*[([](user|the user|you)[)\]]$/i, '')).replace(/^(?:the )?user(?: says| said)?\s*:\s*/i, '').replace(/^because\s+/i, '')
    .replace(/^(The|This|That|These|Those|It|Its|We|Our|They|Their|There|A|An|Otherwise|Every|All)\b/, (w) => w.toLowerCase());
}
function lowerSituation(s) {
  return stripEnd(s).replace(/^(User|The|While|When|During|After|Before|Adding|Agreed|Said|Asked|In|On|At|A|An|It|We|Our)\b/, (w) => w.toLowerCase());
}
// Keep our own delimiters out of the free-text parts so a line always parses back.
// Balanced, one-level parentheses ("render()", "(see the ADR)") stay as written (fresh-eyes F9); others become brackets.
function safe(s) {
  const kept = [];
  const t = s.replace(/;/g, ',').replace(/<!--|-->/g, '').replace(/\(([^()]*)\)/g, (m, x) => `\u0000${kept.push(x) - 1}\u0000`);
  return t.replace(/[()]/g, (c) => (c === '(' ? '[' : ']')).replace(/\u0000(\d+)\u0000/g, (m, i) => `(${kept[+i]})`);
}
// The trailing provenance group "(role, date, situation; applies to scope)", which may hold one level of parentheses.
const PROV = '\\((?:[^()]|\\([^()]*\\))*\\)';
// The visible text without its trailing provenance group (and the comment after it).
function withoutProv(text) {
  return String(text).replace(new RegExp('\\s*' + PROV + '\\s*(?:<!--[\\s\\S]*?-->)?\\s*$'), '');
}

// Matchers in the trailing comment: words joined by +, alternatives by commas; those characters (and spaces) escaped.
function enc(s) {
  return String(s).replace(/[%+,\s<>]/g, (c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'));
}
function dec(s) {
  try { return decodeURIComponent(s); } catch { return s; }
}
function guardOf(metaRest) {
  const b = /(?:^|\s)bash:(\S+)/.exec(metaRest || '');
  const p = /(?:^|\s)path:(\S+)/.exec(metaRest || '');
  const im = /(?:^|\s)import:(\S+)/.exec(metaRest || '');
  const co = /(?:^|\s)code:(\S+)/.exec(metaRest || '');
  if (!b && !p && !im && !co) return null;
  const out = {
    bash: b ? b[1].split(',').filter(Boolean).map((alt) => alt.split('+').map(dec).filter(Boolean)).filter((ws) => ws.length) : [],
    paths: p ? p[1].split(',').map(dec).filter(Boolean) : [],
  };
  if (im) out.imports = im[1].split(',').map(dec).filter(Boolean);
  if (co) out.code = co[1].split(',').map(dec).filter(Boolean);
  return out;
}

// Task triggers in the trailing comment: task:<kind>[,<kind>], onbash:<words+joined>, onpath:<glob>.
function taskOf(metaRest) {
  const t = /(?:^|\s)task:(\S+)/.exec(metaRest || '');
  const b = /(?:^|\s)onbash:(\S+)/.exec(metaRest || '');
  const p = /(?:^|\s)onpath:(\S+)/.exec(metaRest || '');
  if (!t && !b && !p) return null;
  return {
    kinds: t ? t[1].split(',').filter(Boolean) : [],
    bash: b ? b[1].split(',').filter(Boolean).map((alt) => alt.split('+').map(dec).filter(Boolean)).filter((ws) => ws.length) : [],
    paths: p ? p[1].split(',').map(dec).filter(Boolean) : [],
  };
}

function newId() {
  return crypto.randomBytes(3).toString('hex');
}

function missing(l) {
  return REQUIRED.filter((k) => !clean(l[k]));
}

function format(l) {
  const rule = stripEnd(l.rule).replace(/<!--|-->/g, '');
  const because = safe(stripBecause(l.because));
  let prov = `${safe(clean(l.role))}, ${clean(l.date)}, ${safe(lowerSituation(l.situation))}`;
  if (l.commit) prov += `, at commit ${clean(l.commit)}`;
  prov += `; applies to ${safe(stripEnd(l.scope))}`;
  if (l.ends && l.ends.kind) prov += `; ends when ${safe(stripEnd(l.endsText || require('./conditions').describe(l.ends)))}`;
  let meta = `m:${l.id}`;
  if (l.ends && l.ends.kind) meta += ` ends:${l.ends.kind}=${String(l.ends.value).replace(/\s+/g, '_')}`;
  if (l.ends && l.ends.tip) meta += ` tip:${l.ends.tip}`;
  if (l.ends && l.ends.tip && l.ends.fresh) meta += ' fresh:1';
  if (l.guard && l.guard.bash && l.guard.bash.length) meta += ' bash:' + l.guard.bash.map((ws) => ws.map(enc).join('+')).join(',');
  if (l.guard && l.guard.paths && l.guard.paths.length) meta += ' path:' + l.guard.paths.map(enc).join(',');
  if (l.guard && l.guard.imports && l.guard.imports.length) meta += ' import:' + l.guard.imports.map(enc).join(',');
  if (l.guard && l.guard.code && l.guard.code.length) meta += ' code:' + l.guard.code.map(enc).join(',');
  if (l.task && l.task.kinds && l.task.kinds.length) meta += ' task:' + l.task.kinds.join(',');
  if (l.task && l.task.bash && l.task.bash.length) meta += ' onbash:' + l.task.bash.map((ws) => ws.map(enc).join('+')).join(',');
  if (l.task && l.task.paths && l.task.paths.length) meta += ' onpath:' + l.task.paths.map(enc).join(',');
  return `- ${rule}, because ${because}. (${prov}) <!-- ${meta} -->`;
}

const LINE_RE = /^\s*[-*]\s+(.*?), because (.*?)\. \(((?:[^()]|\([^()]*\))*)\)\s*<!--\s*m:([0-9a-z]+)((?:\s+[a-z_]+:\S+)*)\s*-->\s*$/i;

function parse(text) {
  const m = LINE_RE.exec(text);
  if (!m) return null;
  const [, rule, because, provText, id, metaRest] = m;
  const parts = provText.split(';').map((s) => s.trim());
  const head = parts.shift().split(',').map((s) => s.trim());
  // The role may hold commas ("user, citing the tech lead"): it is everything before the date.
  const di = head.findIndex((h) => /^\d{4}-\d{2}-\d{2}$/.test(h));
  const role = di > 0 ? head.splice(0, di).join(', ') : head.shift();
  const date = head.shift();
  let commit = null;
  const last = head[head.length - 1] || '';
  const cm = /^at commit ([0-9a-f]{4,40})$/.exec(last);
  if (cm) { commit = cm[1]; head.pop(); }
  const situation = head.join(', ');
  let scope = '', endsText = null;
  for (const p of parts) {
    if (p.startsWith('applies to ')) scope = p.slice('applies to '.length);
    else if (p.startsWith('ends when ')) endsText = p.slice('ends when '.length);
  }
  let ends = null;
  const em = /ends:([a-z_]+)=(\S+)/.exec(metaRest || '');
  if (em) ends = { kind: em[1], value: em[2] };
  const tm = /tip:([0-9a-f]{4,40})/.exec(metaRest || '');
  if (ends && tm) ends.tip = tm[1];
  if (ends && tm && /\bfresh:1\b/.test(metaRest || '')) ends.fresh = true;
  const out = { rule, because, role, date, situation, scope, id, ends, commit, raw: text };
  const guard = guardOf(metaRest);
  if (guard) out.guard = guard;
  const task = taskOf(metaRest);
  if (task) out.task = task;
  if (endsText) out.endsText = endsText;
  return out;
}

function idOf(text) {
  const m = /<!--\s*m:([0-9a-z]+)[\s\S]*?-->/i.exec(text);
  return m ? m[1] : null;
}

// The visible text of a line, without the bullet and the hidden comment.
function visible(text) {
  return text.replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*[-*]\s+/, '').trim();
}

module.exports = { format, parse, idOf, missing, newId, visible, guardOf, taskOf, withoutProv, PROV, REQUIRED };
