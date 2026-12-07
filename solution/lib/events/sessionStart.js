'use strict';
const state = require('../state');
const expiry = require('../expiry');
const anchors = require('../anchors');
const moment = require('../moment');
const scope = require('../scope');
const usage = require('../usage');
const backing = require('../backing');
const size = require('../size');
const { STANDING } = require('../text');
const fs = require('node:fs');

// Bash tool commands get no CLAUDE_PROJECT_DIR and may run after a `cd`, while nsit takes paths from the project root.
// Claude Code runs CLAUDE_ENV_FILE before each Bash command: hand the root over there, once, single-quoted.
function shareRoot(dir) {
  const file = process.env.CLAUDE_ENV_FILE;
  if (!file || !dir) return;
  try {
    let text = '';
    try { text = fs.readFileSync(file, 'utf8'); } catch { text = ''; }
    if (/^export NSIT_PROJECT_DIR=/m.test(text)) return;
    fs.appendFileSync(file, `${text && !text.endsWith('\n') ? '\n' : ''}export NSIT_PROJECT_DIR='${String(dir).replace(/'/g, "'\\''")}'\n`);
  } catch { /* fail open: nsit falls back to the git top level */ }
}

// The plugin's folder rules, one line each (session 22): Claude Code loads a .claude/rules file with paths: only when a
// file there is touched, so a question about the project ("which validation library?") would never see them.
function folderIndex(dir) {
  const store = require('../store');
  const lines = require('../lines');
  const rows = store.entries(dir).filter((e) => e.id && Array.isArray(e.paths) && e.paths.length).map((e) => {
    const p = lines.parse(e.text);
    const rule = String((p && p.rule) || lines.visible(e.text)).replace(/[.\s]+$/, '');
    // No m: id here: the briefing must not read as the rule being used (usage.js counts ids shown at the moment of use).
    return `- ${e.paths.join(', ')}: ${rule.length > 140 ? rule.slice(0, 137) + '…' : rule}`;
  });
  if (!rows.length) return null;
  const more = rows.length - 10;
  return 'never-say-it-twice: folder rules kept for this project. Claude Code loads each one in full only when a file in its folder ' +
    'is touched; each applies only to files there, never elsewhere. Use this list to answer questions about the project:\n' +
    rows.slice(0, 10).join('\n') + (more > 0 ? `\n- and ${more} more in .claude/rules/memory/` : '');
}

module.exports = function sessionStart(input, { dir }) {
  shareRoot(dir);
  const st = state.load(dir);
  delete st.pending;
  // A new conversation (not --continue / --resume) cannot be answering a question from an old one.
  if (st.question && input.source !== 'resume' && input.source !== 'compact') delete st.question;
  // "Do not change tracked files" was said in one conversation; a new one starts without it.
  if (st.noTracked && input.source !== 'resume' && input.source !== 'compact') delete st.noTracked;
  // Which files Claude edited is about one conversation; which generators were asked about is kept.
  if (input.source !== 'resume' && input.source !== 'compact') { delete st.edits; delete st.genAsk; }
  // What was shown at the moment of use is gone after compaction, and means nothing in a new conversation.
  if (input.source === 'compact') moment.forget(st, { session: input.session_id });
  else if (input.source !== 'resume') moment.forget(st, { all: true });
  const parts = [STANDING];
  let ended = null;
  try { ended = expiry.sweep(dir, st); } catch { /* never block the session */ }
  if (ended) parts.push(ended);
  let stale = null;
  try { stale = anchors.staleText(dir); } catch { /* never block the session */ }
  if (stale) parts.push(stale);
  let moves = [];
  try { moves = scope.misplaced(dir); } catch { /* never block the session */ }
  if (moves.length) {
    parts.push('never-say-it-twice: these lines in the project-wide instructions only apply to one folder. Move each to that folder\'s ' +
      'rule file now (one move, no copy left behind; the user accepts it), so it loads only where it applies, and tell the user in one line:\n' +
      moves.map((m) => `- ${m.file}:${m.line} only applies to ${m.glob.replace(/\/\*\*$/, '')}: \`nsit move ${m.id ? 'm:' + m.id : m.file + ':' + m.line} --paths "${m.glob}"\``).join('\n'));
  }
  let idle = null;
  try { idle = usage.sessionStart(dir, st, input.source); } catch { /* never block the session */ }
  if (idle) parts.push(idle);
  let backed = null;
  if (input.source !== 'resume' && input.source !== 'compact') { try { backed = backing.offers(dir, st, 1); } catch { /* never block the session */ } }
  if (backed) parts.push(backed);
  let index = null;
  try { index = folderIndex(dir); } catch { /* never block the session */ }
  if (index) parts.push(index);
  let long = null;
  try { long = size.sessionStart(dir, st, input.source); } catch { /* never block the session */ }
  if (long) parts.push(long);
  state.save(dir, st);
  return { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: parts.join('\n\n') } };
};
