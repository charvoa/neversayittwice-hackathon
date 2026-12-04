'use strict';
// A tool failed. Bash only: keep its family and error class (never the command or the output), and propose a
// CLAUDE.md line when the same family has failed in two sessions.
const state = require('../state');
const failures = require('../failures');

module.exports = function postToolUseFailure(input, { dir }) {
  if (input.tool_name !== 'Bash' || input.is_interrupt) return null;
  const st = state.load(dir);
  const text = failures.noteFailure(dir, st, { command: String((input.tool_input || {}).command || ''), error: String(input.error || ''), session: input.session_id });
  state.save(dir, st);
  return text ? { hookSpecificOutput: { hookEventName: 'PostToolUseFailure', additionalContext: text } } : null;
};
