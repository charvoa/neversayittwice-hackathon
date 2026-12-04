'use strict';
const state = require('../state');
const { STANDING } = require('../text');

module.exports = function sessionStart(input, { dir }) {
  const st = state.load(dir);
  if (st.pending) { delete st.pending; state.save(dir, st); }
  return { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: STANDING } };
};
