'use strict';
const state = require('../state');
const capture = require('../capture');
const moment = require('../moment');
const { findSecrets } = require('../secrets');
const T = require('../text');
const expiry = require('../expiry');
const guard = require('../guard');
const usage = require('../usage');

const QUESTION_TTL_MS = 2 * 60 * 60 * 1000;

module.exports = function userPromptSubmit(input, { dir }) {
  const prompt = String(input.prompt || '');
  const st = state.load(dir);
  const parts = [];
  const now = Date.now();

  // The person typed the override: that is the whole message.
  const granted = guard.grant(dir, st, prompt);
  if (granted) {
    state.save(dir, st);
    return { hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: granted } };
  }

  try { usage.mark(dir, st, input); } catch { /* counts are a cache */ }
  // This turn asks for what a kept ban rules out: Claude may not lift that ban with nsit this turn (lib/events/preToolUse.js).
  let banned = null;
  try { banned = guard.asksBanned(dir, prompt); } catch { banned = null; }
  if (banned) st.bannedAsk = { ...banned, at: now }; else delete st.bannedAsk;
  const ended = expiry.sweepIfDue(dir, st, { budgetMs: expiry.HOOK_BUDGET_MS });
  if (ended) parts.push(ended);
  const said = expiry.saidEnded(dir, prompt);
  if (said) parts.push(said);

  const sec = findSecrets(prompt, { projectDir: dir });
  let corr = null;
  try { corr = guard.correction(dir, st, prompt); } catch { /* never block the prompt */ }
  const answered = st.question && typeof st.question.at === 'number' && now - st.question.at < QUESTION_TTL_MS;
  if (sec.length) {
    parts.push(T.secretWarning([...new Set(sec.map((s) => s.kind))]));
  } else if (corr && corr.lesson) {
    parts.push(corr.text);
    st.pending = { kind: 'decision', at: now };
  } else if (answered) {
    parts.push(T.ANSWER);
    st.pending = { kind: 'decision', at: now };
  } else if (capture.hasEnd(prompt)) {
    parts.push(T.UNTIL);
    let said = null;
    try { said = expiry.endsSaid(dir, prompt); } catch { said = null; }
    if (said) parts.push(`The words give the end, checked in this repo: --ends ${said} (no need to look it up).`);
    st.pending = { kind: 'decision', at: now };
  } else if (capture.isDecision(prompt)) {
    parts.push(T.DECISION);
    st.pending = { kind: 'decision', at: now };
  }
  // The decision cites a role (the backend lead, the DBA): the ask spells it, or --role user is copied as is (H3-02).
  if (st.pending && st.pending.kind === 'decision' && st.pending.at === now) {
    const role = capture.citedRole(prompt);
    if (role) parts.push(`The user cites the ${role}: use --role 'user, citing the ${role.replace(/'/g, '’')}' (a role, never a name).`);
  }
  if (st.question) delete st.question;
  // The person forbade changing tracked files: every ask this session offers --local (session 21, H3-07).
  if (capture.forbidsTracked(prompt)) {
    st.noTracked = { at: now, session: input.session_id || '' };
    if (st.pending && st.pending.kind === 'decision' && st.pending.at === now) parts.push(T.LOCAL_SCOPE.trim());
  }
  if (corr && !corr.lesson) parts.push(corr.text);

  const folder = moment.forPrompt(dir, st, input, prompt);
  if (folder) parts.push(folder);
  let answers = null;
  try { answers = moment.forQuestion(dir, st, input, prompt); } catch { /* never block the prompt */ }
  if (answers) parts.push(answers);
  let job = null;
  try { job = moment.forJob(dir, st, input, prompt); } catch { /* never block the prompt */ }
  if (job) parts.push(job);

  state.save(dir, st);
  if (!parts.length) return null;
  return { hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: parts.join('\n') } };
};
