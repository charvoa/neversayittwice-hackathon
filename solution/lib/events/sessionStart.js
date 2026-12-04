'use strict';
const state = require('../state');
const expiry = require('../expiry');
const anchors = require('../anchors');
const { STANDING } = require('../text');

module.exports = function sessionStart(input, { dir }) {
  const st = state.load(dir);
  delete st.pending;
  // A new conversation (not --continue / --resume) cannot be answering a question from an old one.
  if (st.question && input.source !== 'resume' && input.source !== 'compact') delete st.question;
  const parts = [STANDING];
  let ended = null;
  try { ended = expiry.sweep(dir, st); } catch { /* never block the session */ }
  if (ended) parts.push(ended);
  let stale = null;
  try { stale = anchors.staleText(dir); } catch { /* never block the session */ }
  if (stale) parts.push(stale);
  state.save(dir, st);
  return { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: parts.join('\n\n') } };
};
