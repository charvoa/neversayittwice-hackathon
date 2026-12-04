'use strict';
const state = require('../state');
const moment = require('../moment');

module.exports = function subagentStart(input, { dir }) {
  const st = state.load(dir);
  const text = moment.forSubagent(dir, st, input);
  state.save(dir, st);
  return { hookSpecificOutput: { hookEventName: 'SubagentStart', additionalContext: text } };
};
