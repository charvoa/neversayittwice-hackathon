'use strict';
// The instruction files of a project, and the only code that changes them.
//   CLAUDE.md "## Project memory"          project-wide lines (at most CAP)
//   .claude/rules/memory/<scope>.md        folder-scoped lines, native `paths:` frontmatter
//   .claude/memory/HISTORY.md              what ended or was replaced, never loaded
const fs = require('node:fs');
const path = require('node:path');
const lines = require('./lines');
const { findSecrets } = require('./secrets');
const crypto = require('node:crypto');

const CAP = 25;
const SECTION = '## Project memory';
const HISTORY = '.claude/memory/HISTORY.md';
const SKIP_DIRS = new Set(['.git', 'node_modules', '.runs', 'dist', 'build', 'vendor', '.next', 'coverage', '.venv', 'venv', 'target']);

function rel(dir, abs) {
  return path.relative(dir, abs).split(path.sep).join('/');
}

const NAMES = new Set(['CLAUDE.md', 'CLAUDE.local.md']);

// CLAUDE.md files git tracks (16 ms on posthog; asking git for untracked files too costs 350 ms there, on every hook).
// null when there is no git or no repo.
// Asked once per process: a hook lists the files several times, and what git tracks does not change meanwhile (new
// files are found by the walk, which is not cached).
const trackedMemo = new Map();
function gitTracked(dir) {
  if (!trackedMemo.has(dir)) trackedMemo.set(dir, gitTrackedNow(dir));
  return trackedMemo.get(dir);
}
function gitTrackedNow(dir) {
  let t;
  try {
    t = require('node:child_process').execFileSync('git', ['ls-files', '-z', '--', '*CLAUDE.md', '*CLAUDE.local.md'],
      { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 3000, maxBuffer: 16 * 1024 * 1024 });
  } catch { return null; }
  return t.split('\0').filter((f) => f && NAMES.has(path.posix.basename(f)) && !f.startsWith('.claude/') &&
    !f.split('/').slice(0, -1).some((d) => SKIP_DIRS.has(d)));
}

// Every CLAUDE.md / CLAUDE.local.md: a breadth-first walk (shallow folders first) finds them in a normal project; when
// the walk runs out of budget (a big repo), git adds every tracked one (posthog: 81 of 81, where the old capped walk
// saw 39). Small projects never pay the git call. Each found file's CLAUDE.local.md sibling (usually git-ignored, still
// loaded by Claude Code) is added. With no git, the walk gets the old 3000-folder budget.
function instructionFiles(dir) {
  const found = new Set();
  const queue = [[dir, 0]];
  const walk = (budget) => {
    while (queue.length && budget-- > 0) {
      const [d, depth] = queue.shift();
      let list;
      try { list = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
      for (const e of list) {
        if (e.isDirectory()) {
          if (SKIP_DIRS.has(e.name) || e.name.startsWith('.') || depth >= 8) continue; // .claude is read below
          queue.push([path.join(d, e.name), depth + 1]);
        } else if (NAMES.has(e.name)) found.add(rel(dir, path.join(d, e.name)));
      }
    }
  };
  walk(300);
  if (queue.length) {
    const tracked = gitTracked(dir);
    if (tracked) for (const f of tracked) found.add(f);
    else walk(2700);
  }
  for (const f of [...found]) {
    const local = path.posix.join(path.posix.dirname(f), 'CLAUDE.local.md');
    if (!found.has(local) && fs.existsSync(path.join(dir, local))) found.add(local);
  }
  const out = [...found];
  const mdUnder = (sub, recursive) => {
    const base = path.join(dir, sub);
    const go = (d) => {
      let list;
      try { list = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
      for (const e of list) {
        const p = path.join(d, e.name);
        if (e.isDirectory() && recursive) go(p);
        else if (e.isFile() && e.name.endsWith('.md') && rel(dir, p) !== HISTORY) out.push(rel(dir, p));
      }
    };
    go(base);
  };
  mdUnder('.claude/rules', true);
  mdUnder('.claude/memory', false);
  return out;
}

function readText(dir, file) {
  try { return fs.readFileSync(path.join(dir, file), 'utf8'); } catch { return null; }
}

function frontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n)?/.exec(text);
  if (!m) return { paths: null, end: 0 };
  const body = m[1];
  let paths = null;
  const inline = /^paths:\s*\[(.*)\]\s*$/m.exec(body);
  if (inline) paths = inline[1].split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
  else {
    const block = /^paths:\s*\n((?:\s+-\s+.*\n?)+)/m.exec(body);
    if (block) paths = block[1].split('\n').map((s) => s.replace(/^\s*-\s*/, '').trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    else {
      const one = /^paths:\s*(\S.*)$/m.exec(body);
      if (one) paths = [one[1].trim().replace(/^["']|["']$/g, '')];
    }
  }
  return { paths, end: m[0].split('\n').length - 1 };
}

// Analysis reads at most this much per file: real instruction files are a few KB, and every hook must finish inside its
// timeout whatever is in the project. A larger file is left out of analysis (never out of writes: writes read it whole).
const MAX_ANALYSE = 512 * 1024;

const LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s/;

// Rule-like lines: bullets and prose, not headings, frontmatter, code or bare comments.
function fileEntries(dir, file) {
  try { if (fs.statSync(path.join(dir, file)).size > MAX_ANALYSE) return []; } catch { return []; }
  const text = readText(dir, file);
  if (text == null || text.includes('\u0000')) return []; // unreadable or binary
  const fm = frontmatter(text);
  const out = [];
  let inCode = false;
  let last = null; // the entry the previous row belongs to, if that row was rule text
  text.split('\n').forEach((t, i) => {
    if (i < fm.end) return;
    if (/^\s*(```|~~~)/.test(t)) { inCode = !inCode; last = null; return; }
    if (inCode || !t.trim() || /^\s*#/.test(t) || /^\s*<!--.*-->\s*$/.test(t) || /^\s*[|>]/.test(t)) { last = null; return; }
    // Semantic line breaks: a row that is not a new item continues the rule above it (an indented row under a bullet
    // always; any other row while the sentence above is unfinished). Kept lines are one row each and never take a continuation.
    const id = lines.idOf(t);
    if (last && !last.id && !id && !LIST_ITEM.test(t) && ((last.bullet && /^\s/.test(t)) || !/[.!?:]\s*$/.test(last.text))) {
      last.text = last.text.replace(/\s+$/, '') + ' ' + t.trim();
      last.end = i + 1;
      return;
    }
    last = { file, line: i + 1, end: i + 1, text: t, id, paths: fm.paths, bullet: LIST_ITEM.test(t) };
    out.push(last);
  });
  for (const e of out) delete e.bullet;
  return out;
}

// Inside readOnly(fn) every instruction file is read once (session 22): a PreToolUse Bash call asks for the entries
// from the guard, the env-lesson check and the task reminder, and writes no instruction file. Copies are returned.
let MEMO = null;
function entries(dir) {
  if (!MEMO) return instructionFiles(dir).sort().flatMap((f) => fileEntries(dir, f));
  if (!MEMO.has(dir)) MEMO.set(dir, instructionFiles(dir).sort().flatMap((f) => fileEntries(dir, f)));
  return MEMO.get(dir).slice();
}
function readOnly(fn) {
  const prev = MEMO;
  MEMO = new Map();
  try { return fn(); } finally { MEMO = prev; }
}

// Atomic: a temp file next to the real one (through a symlink: next to its target), then rename. A reader or a
// crash never sees half a file (audit E-2: two parallel forgets used to leave CLAUDE.md empty).
function write(dir, file, text) {
  let abs = path.join(dir, file);
  try { abs = fs.realpathSync(abs); } catch { /* new file */ }
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  let mode = null;
  try { mode = fs.statSync(abs).mode & 0o777; } catch { /* new file */ }
  const tmp = `${abs}.nsit-${process.pid}-${crypto.randomBytes(4).toString('hex')}.tmp`;
  try {
    fs.writeFileSync(tmp, text, mode != null ? { mode } : undefined);
    fs.renameSync(tmp, abs);
  } catch (err) {
    try { fs.unlinkSync(tmp); } catch { /* gone */ }
    throw err;
  }
}

// One writer at a time per project (audit E-1/E-2): an O_EXCL lock file in .claude/memory, git-ignored. A lock left by
// a dead process or older than LOCK_STALE_MS is taken over; after LOCK_WAIT_MS the write goes ahead (fail open: a
// hook must never hang). Re-entrant within a process (move -> addScopedLine).
const LOCK = '.claude/memory/.lock';
const LOCK_STALE_MS = 10000, LOCK_WAIT_MS = 2000;
let lockDepth = 0;
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function lockStale(f) {
  try {
    const st = fs.statSync(f);
    if (Date.now() - st.mtimeMs > LOCK_STALE_MS) return true;
    const pid = Number(JSON.parse(fs.readFileSync(f, 'utf8')).pid);
    if (!pid) return false;
    try { process.kill(pid, 0); return false; } catch (e) { return e.code === 'ESRCH'; }
  } catch { return false; } // being written or just removed: wait
}
function ignoreLock(dir) {
  const g = path.join(dir, '.claude/memory/.gitignore');
  if (!fs.existsSync(g)) { try { fs.writeFileSync(g, '# never-say-it-twice: write lock and temp files\n.lock\n*.tmp\n'); } catch { /* read-only */ } }
}
function withLock(dir, fn) {
  if (lockDepth > 0) { lockDepth++; try { return fn(); } finally { lockDepth--; } }
  const f = path.join(dir, LOCK);
  let fd = null;
  try { fs.mkdirSync(path.dirname(f), { recursive: true }); ignoreLock(dir); } catch { /* read-only: no lock */ }
  const until = Date.now() + LOCK_WAIT_MS;
  while (fd == null) {
    try { fd = fs.openSync(f, 'wx'); fs.writeSync(fd, JSON.stringify({ pid: process.pid, at: Date.now() })); break; } catch (e) {
      if (e.code !== 'EEXIST') break; // no lock possible: go ahead
      if (lockStale(f)) { try { fs.unlinkSync(f); } catch { /* someone else did */ } continue; }
      if (Date.now() > until) break;
      sleep(5 + Math.floor(Math.random() * 15));
    }
  }
  lockDepth++;
  try { return fn(); } finally {
    lockDepth--;
    if (fd != null) { try { fs.closeSync(fd); } catch { /* closed */ } try { fs.unlinkSync(f); } catch { /* gone */ } }
  }
}

function addProjectLine(dir, line, { local = false } = {}) { return withLock(dir, () => addProjectLineNow(dir, line, { local })); }
function addProjectLineNow(dir, line, { local = false } = {}) {
  const file = local ? LOCAL : 'CLAUDE.md';
  if (local) refuseTrackedLocal(dir);
  let text = readText(dir, file);
  if (text == null) text = local ? '# Local instructions (this checkout only, not tracked by git)\n' : '# Project instructions\n';
  let rows = text.split('\n');
  if (rows[rows.length - 1] === '') rows.pop();
  let h = rows.findIndex((r) => r.trim() === SECTION);
  if (h < 0) {
    while (rows.length && rows[rows.length - 1].trim() === '') rows.pop();
    rows.push('', SECTION);
    h = rows.length - 1;
  }
  let end = rows.length;
  for (let i = h + 1; i < rows.length; i++) if (/^#{1,2}\s/.test(rows[i])) { end = i; break; }
  const count = rows.slice(h + 1, end).filter((r) => /^\s*[-*]\s/.test(r)).length;
  if (count >= CAP) throw new Error(`the ${SECTION} section is at its cap of ${CAP} lines: give the rule a folder scope (--paths), or replace an older line with nsit edit`);
  let at = end;
  while (at > h + 1 && rows[at - 1].trim() === '') at--;
  if (at === h + 1) { rows.splice(at, 0, ''); at++; }
  rows.splice(at, 0, line);
  write(dir, file, rows.join('\n') + '\n');
  if (local) excludeLocal(dir);
  return { file, line: at + 1 };
}

// --local (session 21, holdout3 H3-07): the person forbade changing tracked files. CLAUDE.local.md is loaded by Claude
// Code with CLAUDE.md and, per its docs, kept out of git; nsit keeps it out through .git/info/exclude, which git does
// not track either, so not even .gitignore changes. A CLAUDE.local.md someone committed is tracked: refused.
const LOCAL = 'CLAUDE.local.md';
function gitIn(dir, args) {
  return require('node:child_process').spawnSync('git', args, { cwd: dir, encoding: 'utf8', timeout: 3000 });
}
function refuseTrackedLocal(dir) {
  const r = gitIn(dir, ['ls-files', '--error-unmatch', '--', LOCAL]);
  if (r.status === 0) throw new Error(`refused: ${LOCAL} is tracked in this repository, so --local would change a tracked file. Ask the user where to keep the line.`);
}
function excludeLocal(dir) {
  try {
    if (gitIn(dir, ['rev-parse', '--git-dir']).status !== 0) return; // not a git checkout: nothing to keep it out of
    if (gitIn(dir, ['check-ignore', '-q', '--', LOCAL]).status === 0) return; // already ignored
    const ex = String(gitIn(dir, ['rev-parse', '--git-path', 'info/exclude']).stdout || '').trim();
    const prefix = String(gitIn(dir, ['rev-parse', '--show-prefix']).stdout || '').trim();
    if (!ex) return;
    const f = path.isAbsolute(ex) ? ex : path.join(dir, ex);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    let cur = '';
    try { cur = fs.readFileSync(f, 'utf8'); } catch { cur = ''; }
    fs.appendFileSync(f, (cur && !cur.endsWith('\n') ? '\n' : '') + '/' + prefix + LOCAL + '\n');
  } catch { /* the line is kept; git may list the file as untracked */ }
}

function slugFor(paths) {
  const s = String(paths[0] || '').replace(/[*{}[\]?]+/g, '').replace(/\/+$/, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
  return s || 'general';
}

function addScopedLine(dir, paths, line) { return withLock(dir, () => addScopedLineNow(dir, paths, line)); }
// The file for these paths: one whose paths: frontmatter is the same set, else a new one (audit B-2: two path
// lists with the same first folder must not share a file, or one rule loads for the other's folders).
function scopedFileFor(dir, paths) {
  const want = [...new Set(paths)].sort().join('\n');
  const slug = slugFor(paths);
  for (let n = 1; n < 100; n++) {
    const file = `.claude/rules/memory/${slug}${n > 1 ? '-' + n : ''}.md`;
    const t = readText(dir, file);
    if (t == null) return file;
    const fp = frontmatter(t).paths;
    if (fp && [...new Set(fp)].sort().join('\n') === want) return file;
  }
  return `.claude/rules/memory/${slug}-${Date.now().toString(36)}.md`;
}
function addScopedLineNow(dir, paths, line) {
  const file = scopedFileFor(dir, paths);
  let text = readText(dir, file);
  if (text == null) {
    text = '---\npaths:\n' + paths.map((p) => `  - "${p}"`).join('\n') + '\n---\n\n' + `# Rules for ${paths.join(', ')}\n\n`;
  }
  const count = fileEntries(dir, file).length;
  if (count >= 40) throw new Error(`${file} is at its cap of 40 lines: replace an older line with nsit edit`);
  if (!text.endsWith('\n')) text += '\n';
  text += line + '\n';
  write(dir, file, text);
  return { file, line: text.split('\n').length - 1 };
}

function find(dir, ref) {
  ref = String(ref || '').trim();
  const idm = /^m:([0-9a-z]+)$/i.exec(ref) || /^([0-9a-f]{6})$/.exec(ref);
  if (idm) {
    const e = entries(dir).find((x) => x.id === idm[1]);
    if (!e) throw new Error(`no line with id m:${idm[1]} in the instruction files`);
    return e;
  }
  const fm = /^(.+):(\d+)$/.exec(ref);
  if (!fm) throw new Error(`bad reference "${ref}": use m:<id> or <file>:<line> as printed by nsit similar`);
  let file = fm[1].replace(/^\.\//, '');
  if (path.isAbsolute(file)) {
    const abs = file;
    file = rel(dir, abs);
    if (file.startsWith('../')) { try { file = rel(fs.realpathSync(dir), path.join(fs.realpathSync(path.dirname(abs)), path.basename(abs))); } catch { /* keep: refused below */ } }
  }
  const norm = path.posix.normalize(file);
  if (norm === '..' || norm.startsWith('../') || path.isAbsolute(norm)) throw new Error(`refused: ${fm[1]} is outside the project; nsit only changes this project's instruction files`);
  file = norm;
  // Only the instruction files nsit reads (audit B-1: `forget package.json:1` used to empty package.json).
  if (!instructionFiles(dir).includes(file)) throw new Error(`refused: ${file} is not an instruction file; nsit only changes CLAUDE.md, CLAUDE.local.md and .claude/rules or .claude/memory rule files`);
  const text = readText(dir, file);
  if (text == null) throw new Error(`no line: ${file} does not exist`);
  const e = fileEntries(dir, file).find((x) => x.line === Number(fm[2]));
  if (!e) throw new Error(`${file}:${fm[2]} is not a rule line (heading, blank or outside the file)`);
  return e;
}

function appendHistory(dir, row) {
  let text = readText(dir, HISTORY);
  if (text == null) text = '# Rules that ended or were replaced\n\nKept for the record; Claude Code does not load this file. One line per change.\n\n';
  if (!text.endsWith('\n')) text += '\n';
  write(dir, HISTORY, text + row + '\n');
}

const WITHHELD = '[old wording withheld: it looked like a credential]';

// The old wording for HISTORY.md, unless it holds what looks like a credential: then it is never copied anywhere.
function quote(dir, t, withhold) {
  if (withhold) return '[old wording withheld on request]';
  if (findSecrets(t, { projectDir: dir }).length) return WITHHELD;
  return '"' + lines.visible(t).replace(/"/g, "'") + '"';
}

function setLine(dir, e, newText) {
  const rows = readText(dir, e.file).split('\n');
  const n = (e.end || e.line) - e.line + 1; // a wrapped line spans several rows
  // E-3: the row must still be the one found; never remove whatever now sits at that number.
  const was = e.text.split('\n')[0];
  if (rows[e.line - 1] == null || !(rows[e.line - 1] === was || was.startsWith(rows[e.line - 1].replace(/\s+$/, '')))) {
    throw new Error(`${e.file}:${e.line} changed since it was read; nothing was changed. Run nsit similar again and retry.`);
  }
  if (newText == null) rows.splice(e.line - 1, n);
  else rows.splice(e.line - 1, n, newText);
  write(dir, e.file, rows.join('\n'));
}

function today() {
  return process.env.NSIT_TODAY || new Date().toISOString().slice(0, 10);
}

function replace(dir, ref, newLine, { why, date, withhold } = {}) { return withLock(dir, () => replaceNow(dir, ref, newLine, { why, date, withhold })); }
function replaceNow(dir, ref, newLine, { why, date, withhold } = {}) {
  const e = find(dir, ref);
  const id = lines.idOf(newLine);
  // The record first: if it cannot be written, the line stays as it was.
  appendHistory(dir, `- ${date || today()}: replaced in ${e.file}: ${quote(dir, e.text, withhold)} → m:${id}. Why: ${String(why || 'updated').replace(/\s+/g, ' ').trim()}`);
  setLine(dir, e, newLine);
  return { file: e.file, line: e.line, old: e.text };
}

function forget(dir, ref, { why, date, withhold } = {}) { return withLock(dir, () => forgetNow(dir, ref, { why, date, withhold })); }
function forgetNow(dir, ref, { why, date, withhold } = {}) {
  const e = find(dir, ref);
  appendHistory(dir, `- ${date || today()}: ended in ${e.file}: ${quote(dir, e.text, withhold)}. Why: ${String(why || 'no longer applies').replace(/\s+/g, ' ').trim()}`);
  setLine(dir, e, null);
  return { file: e.file, line: e.line, old: e.text };
}

function move(dir, ref, paths, newText, { date } = {}) { return withLock(dir, () => moveNow(dir, ref, paths, newText, { date })); }
function moveNow(dir, ref, paths, newText, { date } = {}) {
  const e = find(dir, ref);
  if (e.file.startsWith('.claude/rules/memory/') && e.paths && e.paths.join() === paths.join()) throw new Error(`${e.file} already applies to ${paths.join(', ')}`);
  if (findSecrets([e.text, newText || '', paths.join(' ')].join('\n'), { projectDir: dir }).length) {
    throw new Error('refused: the line contains what looks like a credential, so it is not copied anywhere. Remove the value from it first (nsit edit), then move it.');
  }
  // Undo the copy if the old line cannot be removed, so a failed move never leaves it in two files (audit E-4).
  const target = scopedFileFor(dir, paths);
  const before = readText(dir, target);
  const r = addScopedLine(dir, paths, newText == null ? e.text : newText);
  try { setLine(dir, e, null); } catch (err) {
    try { if (before == null) fs.unlinkSync(path.join(dir, target)); else write(dir, target, before); } catch { /* reported below */ }
    throw new Error(`${e.file}:${e.line} could not be changed (${err.code || err.message}), so nothing was moved.`);
  }
  appendHistory(dir, `- ${date || today()}: moved from ${e.file} to ${r.file}: ${quote(dir, e.text)}. Why: it only applies to ${paths.join(', ')}`);
  return { from: e.file, to: r.file, line: r.line };
}

module.exports = { readOnly, LOCAL, withLock, setLine, WITHHELD, move, CAP, SECTION, HISTORY, instructionFiles, entries, fileEntries, frontmatter, addProjectLine, addScopedLine, replace, forget, find, today, readText };
