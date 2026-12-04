'use strict';
const state = require('../state');
const expiry = require('../expiry');
const anchors = require('../anchors');
const moment = require('../moment');
const scope = require('../scope');
const { STANDING } = require('../text');

module.exports = function sessionStart(input, { dir }) {
  const st = state.load(dir);
  delete st.pending;
  // A new conversation (not --continue / --resume) cannot be answering a question from an old one.
  if (st.question && input.source !== 'resume' && input.source !== 'compact') delete st.question;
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
  state.save(dir, st);
  return { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: parts.join('\n\n') } };
};
