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

function mentionsNsit(cmd) {
  return /(^|[\s/])nsit(\s|$)/.test(String(cmd || ''));
}

const INSTR = /(CLAUDE(\.local)?\.md|\.claude\/(rules|memory)\/)/;
function writesInstructionFile(cmd) {
  const s = String(cmd || '');
  return INSTR.test(s) && /(>|\btee\b|\bsed\s+-i|\bcp\b|\bmv\b|\bdd\b|\bperl\s+-[a-z]*i)/.test(s);
}

module.exports = { words, isNsitOnly, mentionsNsit, writesInstructionFile };
