'use strict';
// After a tool: note that a decision was kept, re-check kept lines for repeats/contradictions, and turn an
// AskUserQuestion answer into a "keep it" nudge.
const state = require('../state');
const store = require('../store');
const { conflicts } = require('../similarity');
const T = require('../text');
const expiry = require('../expiry');

function ctx(text) {
  return { hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: text } };
}

function markRecorded(dir) {
  const st = state.load(dir);
  if (st.pending) { st.pending.recorded = true; state.save(dir, st); }
}

function recheck(dir) {
  const c = conflicts(store.entries(dir)).slice(0, 3);
  if (!c.length) return null;
  return ctx(T.P + 'these instruction lines now repeat or contradict each other; merge them so only one stays ' +
    '(`nsit edit <ref> …` to reword one, `nsit forget <ref> --why …` to drop the other):\n' +
    c.map((x) => `- ${x.kind}: ${x.a.file}:${x.a.line} and ${x.b.file}:${x.b.line} (${x.why})`).join('\n'));
}

module.exports = function postToolUse(input, { dir }) {
  const tool = input.tool_name;
  const ti = input.tool_input || {};
  if (tool === 'AskUserQuestion') {
    const st = state.load(dir);
    st.pending = { kind: 'decision', at: Date.now() };
    state.save(dir, st);
    return ctx(T.ASKED);
  }
  if (tool === 'Bash') {
    if (expiry.GIT_RE.test(String(ti.command || ''))) {
      const st = state.load(dir);
      const ended = expiry.sweep(dir, st);
      state.save(dir, st);
      return ended ? ctx(ended) : null;
    }
    if (!/(^|[\s/])nsit\s+(remember|edit|forget)\b/.test(String(ti.command || ''))) return null;
    markRecorded(dir);
    return recheck(dir);
  }
  if ((tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit') && /(^|\/)CLAUDE(\.local)?\.md$/.test(String(ti.file_path || ''))) {
    markRecorded(dir);
    return recheck(dir);
  }
  return null;
};
