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

// Claude Code replaces a hook text over 10,000 characters with a file path and a 2,000-character preview that Claude
// is not asked to read (session 22). Every text stays at or under MAX_TEXT, cut at a line break, with a note.
const MAX_TEXT = 9500;
function fit(text, max = MAX_TEXT) {
  if (typeof text !== 'string' || text.length <= max) return text;
  const rows = text.split('\n');
  const note = (n) => `\n\nnever-say-it-twice: ${n} more line${n === 1 ? '' : 's'} cut here, so that Claude Code shows this in full; run \`nsit lint\` or read the instruction files for the rest.`;
  let kept = [], used = 0;
  for (const r of rows) {
    if (used + r.length + 1 + note(rows.length).length > max) break;
    kept.push(r); used += r.length + 1;
  }
  if (!kept.length) kept = [rows[0].slice(0, max - note(rows.length).length - 1)];
  return kept.join('\n') + note(rows.length - kept.length);
}
function capped(out) {
  if (!out || typeof out !== 'object') return out;
  for (const k of ['systemMessage', 'reason']) if (typeof out[k] === 'string') out[k] = fit(out[k]);
  const h = out.hookSpecificOutput;
  if (h && typeof h === 'object') for (const k of ['additionalContext', 'permissionDecisionReason']) if (typeof h[k] === 'string') h[k] = fit(h[k]);
  return out;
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
  return capped(load()(input, { dir: projectDir(input), root: process.env.CLAUDE_PLUGIN_ROOT || require('node:path').join(__dirname, '..') }));
}

function main() {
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

if (require.main === module) main();

module.exports = { run, main, fit, MAX_TEXT };
