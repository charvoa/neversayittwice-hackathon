'use strict';
// Instruction files have a budget: every line of CLAUDE.md is read in every session, and the Proxify guide "Writing
// CLAUDE.md" sets about 200 lines ("if removing a line wouldn't cause Claude to make mistakes, cut it"). The plugin
// never shortens a file itself: nsit lint reports it, and session start asks Claude to propose a shorter file to the
// person, once per file, again only after it has grown by GROWTH more lines.
const store = require('./store');

const LIMIT = 200;
const GROWTH = 50;

function count(text) {
  return text.replace(/\s+$/, '').split(/\r?\n/).length;
}

// Loaded in every session: the root CLAUDE.md, .claude/CLAUDE.md, CLAUDE.local.md and rule files without paths:.
// A nested CLAUDE.md or a path-scoped rule file is read only when Claude works in its folder.
function everySession(file, text) {
  if (file === 'CLAUDE.md' || file === '.claude/CLAUDE.md' || file === 'CLAUDE.local.md') return true;
  return file.startsWith('.claude/rules/') && !store.frontmatter(text).paths;
}

// [{ file, lines, always }] for every instruction file over LIMIT lines.
function longFiles(dir) {
  const out = [];
  for (const file of store.instructionFiles(dir)) {
    const t = store.readText(dir, file);
    if (t == null) continue;
    const lines = count(t);
    if (lines > LIMIT) out.push({ file, lines, always: everySession(file, t) });
  }
  return out;
}

// Session start text for files over budget that were not shown yet (or have grown since), or null.
function sessionStart(dir, st, source) {
  if (source === 'resume' || source === 'compact') return null;
  st.sized = st.sized && typeof st.sized === 'object' ? st.sized : {};
  const show = [];
  for (const f of longFiles(dir)) {
    if (!f.always) continue;
    const seen = st.sized[f.file];
    if (typeof seen === 'number' && f.lines < seen + GROWTH) continue;
    st.sized[f.file] = f.lines;
    show.push(f);
  }
  if (!show.length) return null;
  return 'never-say-it-twice: ' + show.map((f) => `${f.file} is ${f.lines} lines`).join(', ') +
    `; instruction files work best under about ${LIMIT} lines, because every line is read in every session. ` +
    'Propose to the user, in one short message, how to shorten it: move lines that apply to one folder into that folder\'s rule file (`nsit move`), ' +
    'merge duplicates, and cut lines that would not change what Claude does. Change nothing until the user agrees, and never remove the user\'s own lines without asking.';
}

module.exports = { LIMIT, longFiles, sessionStart };
