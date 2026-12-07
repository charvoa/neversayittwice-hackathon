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
    out = { decision: 'block', reason: p.kind === 'lesson' ? T.stopLesson(st) : T.stopBlock(st) };
    // A build-step ask pending as well goes in the same block: the next Stop has stop_hook_active and would drop it
    // (session 22, holdout3 H3-08-3).
    let gen = null;
    try { gen = require('../generated').stopAsk(st); } catch { gen = null; }
    if (gen) out.reason += '\n\nAlso: ' + gen;
  } else {
    // asked for a lesson, and the turn after it kept none: Claude declined it (a one-off, a broken script); never ask
    // again for the same failing form (fresh-eyes F7)
    if (p && p.kind === 'lesson' && p.blocked && !p.recorded && p.fam) {
      const key = p.dkey || (p.noGuard ? 'env:' : '') + require('../failures').canon(p.fam);
      st.declined = [...(Array.isArray(st.declined) ? st.declined : []).filter((k) => k !== key), key].slice(-30);
    }
    delete st.pending;
    // Nothing else asked this turn: a build step rewrote outputs Claude did not edit (session 21, H3-08).
    let gen = null;
    try { gen = require('../generated').stopAsk(st); } catch { gen = null; }
    if (gen) out = { decision: 'block', reason: gen };
  }
  // A block is "once" only if the state that says so is kept: when it cannot be written (read-only data folder),
  // never block, or every turn would block (audit F-3).
  if (!state.save(dir, st)) return null;
  return out;
};
