'use strict';
// Hook dispatcher: node hook.js <Event> < stdin JSON. Any error: exit 0, no output (fail open).
// The only deliberate "no" is a PreToolUse deny, which is a normal JSON answer.
const fs = require('node:fs');

const HANDLERS = {
  SessionStart: () => require('./events/sessionStart'),
  UserPromptSubmit: () => require('./events/userPromptSubmit'),
  PreToolUse: () => require('./events/preToolUse'),
  PostToolUse: () => require('./events/postToolUse'),
  PostToolUseFailure: () => require('./events/postToolUseFailure'),
  Stop: () => require('./events/stop'),
  SubagentStart: () => require('./events/subagentStart'),
};

function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || (input && input.cwd) || process.cwd();
}

function run(event, raw) {
  const load = HANDLERS[event];
  if (!load) return null;
  let input;
  try { input = JSON.parse(raw); } catch { return null; }
  // Claude Code always sends an object with a session_id (and the event's name): anything else is not a hook call.
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  if (typeof input.session_id !== 'string' || !input.session_id) return null;
  if (input.hook_event_name !== undefined && input.hook_event_name !== event) return null;
  return load()(input, { dir: projectDir(input), root: process.env.CLAUDE_PLUGIN_ROOT || require('node:path').join(__dirname, '..') });
}

if (require.main === module) {
  try {
    let raw = '';
    try { raw = fs.readFileSync(0, 'utf8'); } catch { raw = ''; }
    const out = run(process.argv[2], raw);
    if (out) process.stdout.write(JSON.stringify(out) + '\n');
  } catch (e) {
    if (process.env.NSIT_DEBUG) process.stderr.write(String(e && e.stack || e) + '\n');
  }
  process.exitCode = 0;
}

module.exports = { run };
