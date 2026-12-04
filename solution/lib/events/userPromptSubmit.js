'use strict';
const state = require('../state');
const capture = require('../capture');
const scope = require('../scope');
const { findSecrets } = require('../secrets');
const T = require('../text');
const expiry = require('../expiry');

const QUESTION_TTL_MS = 2 * 60 * 60 * 1000;

module.exports = function userPromptSubmit(input, { dir }) {
  const prompt = String(input.prompt || '');
  const st = state.load(dir);
  const parts = [];
  const now = Date.now();

  const ended = expiry.sweepIfDue(dir, st);
  if (ended) parts.push(ended);
  const said = expiry.saidEnded(dir, prompt);
  if (said) parts.push(said);

  const sec = findSecrets(prompt, { projectDir: dir });
  const answered = st.question && typeof st.question.at === 'number' && now - st.question.at < QUESTION_TTL_MS;
  if (sec.length) {
    parts.push(T.secretWarning([...new Set(sec.map((s) => s.kind))]));
  } else if (answered) {
    parts.push(T.ANSWER);
    st.pending = { kind: 'decision', at: now };
  } else if (capture.hasEnd(prompt)) {
    parts.push(T.UNTIL);
    st.pending = { kind: 'decision', at: now };
  } else if (capture.isDecision(prompt)) {
    parts.push(T.DECISION);
    st.pending = { kind: 'decision', at: now };
  }
  if (st.question) delete st.question;

  const rules = scope.rulesFor(dir, prompt, 2);
  if (rules.length) {
    parts.push('never-say-it-twice: rules kept for the files this message names:\n' + rules.map((r) => `- (${r.file}) ${r.visible}`).join('\n'));
  }

  state.save(dir, st);
  if (!parts.length) return null;
  return { hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: parts.join('\n') } };
};
