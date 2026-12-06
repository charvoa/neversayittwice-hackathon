'use strict';
// End of a turn: remember (as a flag, no text) that Claude asked a question, and block once if the user
// stated a decision this turn and nothing was kept.
const state = require('../state');
const capture = require('../capture');
const T = require('../text');

module.exports = function stop(input, { dir }) {
  if (input.stop_hook_active) return null;
  const st = state.load(dir);
  if (capture.askedQuestion(input.last_assistant_message)) st.question = { at: Date.now() };
  else delete st.question;

  let out = null;
  const p = st.pending;
  if (p && (p.kind === 'decision' || p.kind === 'lesson') && !p.recorded && !p.blocked) {
    p.blocked = true;
    out = { decision: 'block', reason: p.kind === 'lesson' ? T.STOP_LESSON : T.STOP_BLOCK };
  } else {
    delete st.pending;
  }
  // A block is "once" only if the state that says so is kept: when it cannot be written (read-only data folder),
  // never block, or every turn would block (audit F-3).
  if (!state.save(dir, st)) return null;
  return out;
};
