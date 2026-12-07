'use strict';
// Just enough shell reading to tell "a single nsit call" from anything else, and to spot writes to instruction files.
const path = require('node:path');

// Split the command into words, honouring quotes. Returns null if anything could run another command:
// an unquoted ; & | < > or newline, or a command substitution / expansion outside single quotes.
function words(cmd) {
  const out = [];
  let cur = '', q = null, started = false;
  for (let i = 0; i < cmd.length; i++) {
    const c = cmd[i];
    if (q === "'") { if (c === "'") q = null; else cur += c; continue; }
    if (c === '`' || (c === '$' && /[({]/.test(cmd[i + 1] || ''))) return null;
    if (q === '"') {
      if (c === '"') q = null;
      else if (c === '\\' && i + 1 < cmd.length) cur += cmd[++i];
      else cur += c;
      continue;
    }
    if (c === "'" || c === '"') { q = c; started = true; continue; }
    if (/[;&|<>\n\r]/.test(c)) return null;
    if (c === '\\' && i + 1 < cmd.length) { cur += cmd[++i]; started = true; continue; }
    if (/\s/.test(c)) { if (started) { out.push(cur); cur = ''; started = false; } continue; }
    cur += c; started = true;
  }
  if (q) return null;
  if (started) out.push(cur);
  return out;
}

// An nsit call whose text the shell would rewrite: a backtick, $( or ${ outside single quotes runs or expands before nsit
// sees it (`nsit similar "never import `moment`"` keeps "never import " and runs `moment`). Session 21, strict run.
function nsitSubstitutes(cmd, root) {
  const t = String(cmd || '').trim();
  const first = t.split(/\s+/);
  const head = first[0] === 'node' ? first[1] : first[0];
  const ours = root ? path.join(root, 'bin', 'nsit') : null;
  if (!head || !(head === 'nsit' || (ours && path.resolve(head.replace(/^['"]|['"]$/g, '')) === ours))) return false;
  let q = null;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q === "'") { if (c === "'") q = null; continue; }
    if (c === '\\' && q !== "'") { i++; continue; }
    if (c === '`' || (c === '$' && /[({]/.test(t[i + 1] || ''))) return true;
    if (c === '"') q = q === '"' ? null : '"';
    else if (c === "'" && !q) q = "'";
  }
  return false;
}

// True only for `nsit …`, `<plugin root>/bin/nsit …` or `node <plugin root>/bin/nsit …`, with nothing chained.
function isNsitOnly(cmd, root) {
  const w = words(String(cmd || '').trim());
  if (!w || !w.length) return false;
  let first = w[0];
  if (first === 'node' && w.length > 1) first = w[1];
  if (first === 'nsit') return w[0] === 'nsit';
  const ours = root ? path.join(root, 'bin', 'nsit') : null;
  return !!ours && path.resolve(first) === ours;
}

// `cd <plain path> && <one nsit call>` (session 22, strict Haiku): the cd changes nothing on disk. The path is one
// plain word or single-quoted, with no $ ` ( ) ; & | < > or backslash, so it can run nothing. Returns the nsit part.
const CD_THEN = /^\s*cd\s+([^\s;&|<>`$()'"\\]+|'[^'\n]*')\s*&&\s*([\s\S]+)$/;
function afterCd(cmd) {
  const m = CD_THEN.exec(String(cmd || ''));
  return m ? m[2] : null;
}
function isCdThenNsit(cmd, root) {
  const rest = afterCd(cmd);
  return rest !== null && isNsitOnly(rest, root);
}

// An nsit call (alone or after cd) whose single or double quote is never closed: an apostrophe inside '…' closes it
// ("the lockfile is pnpm's"). The shell would not run it as written, and nothing approves it.
function nsitUnclosed(cmd, root) {
  const t = (afterCd(cmd) ?? String(cmd || '')).trim();
  const head = t.split(/\s+/);
  const first = head[0] === 'node' ? head[1] : head[0];
  const ours = root ? path.join(root, 'bin', 'nsit') : null;
  if (!first || !(first === 'nsit' || (ours && path.resolve(first.replace(/^['"]|['"]$/g, '')) === ours))) return false;
  let q = null;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q === "'") { if (c === "'") q = null; continue; }
    if (c === '\\') { i++; continue; }
    if (c === '"') q = q === '"' ? null : '"';
    else if (c === "'" && !q) q = "'";
  }
  return q !== null;
}

// A chain (several commands) of which one runs nsit: `cat package.json; nsit similar …`. Strings and paths that only
// mention nsit do not count.
function chainsNsit(cmd, root) {
  let segs;
  try { segs = require('./shellwrites').segments(String(cmd || '')); } catch { return false; }
  if (!Array.isArray(segs) || segs.length < 2) return false;
  const ours = root ? path.join(root, 'bin', 'nsit') : null;
  return segs.some((s) => {
    const w = (s && s.words) || [];
    let first = w[0];
    if (first === 'node' && w.length > 1) first = w[1];
    return first === 'nsit' || (!!ours && !!first && path.resolve(first) === ours);
  });
}

function mentionsNsit(cmd) {
  return /(^|[\s/])nsit(\s|$)/.test(String(cmd || ''));
}

const INSTR = /(CLAUDE(\.local)?\.md|\.claude\/(rules|memory)\/)/;
const INSTR_TARGET = /(^|\/)CLAUDE(\.local)?\.md$|(^|\/)\.claude\/(rules|memory)(\/|$)/;
function writesInstructionFile(cmd) {
  const s = String(cmd || '');
  if (!INSTR.test(s)) return false;
  // The real write targets only (session 22, holdout3 H3-10: `cat .claude/memory/HISTORY.md … 2>/dev/null` was refused
  // because any `>` counted). writeTargets reads redirects, tee, sed -i, cp, mv, dd, perl -i and interpreter one-liners
  // (audit C-4); if it cannot read the command, it counts as a write.
  try { return require('./shellwrites').writeTargets(s).some((t) => INSTR_TARGET.test(t)); } catch { return true; }
}

// The command reads or names an env file (cat .env, cp config/prod.env …), examples aside.
const ENV_NAMED = /(?:^|[\s'"=<(/])(\.env(?:[._-][\w.-]+)?|\.envrc|\.dev\.vars|[\w.-]+\.env)(?=$|[\s'"|;&)>])/g;
function namesEnvFile(cmd) {
  for (const m of String(cmd || '').matchAll(ENV_NAMED)) if (!/[._-](example|sample|template|dist|defaults?)$/.test(m[1])) return true;
  return false;
}

module.exports = { isCdThenNsit, nsitUnclosed, nsitSubstitutes, chainsNsit, words, isNsitOnly, mentionsNsit, writesInstructionFile, namesEnvFile };
