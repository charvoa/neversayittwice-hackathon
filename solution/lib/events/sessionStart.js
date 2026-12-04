'use strict';
const state = require('../state');
const { STANDING } = require('../text');

module.exports = function sessionStart(input, { dir }) {
  const st = state.load(dir);
  let changed = false;
  if (st.pending) { delete st.pending; changed = true; }
  // A new conversation (not --continue / --resume) cannot be answering a question from an old one.
  if (st.question && input.source !== 'resume' && input.source !== 'compact') { delete st.question; changed = true; }
  if (changed) state.save(dir, st);
  return { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: STANDING } };
};
