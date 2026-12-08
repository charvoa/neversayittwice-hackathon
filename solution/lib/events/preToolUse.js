'use strict';
// Allow our own memory command; guard writes to instruction files (no secrets, no rule without its provenance).
const fs = require('node:fs');
const path = require('node:path');
const shell = require('../shell');
const lines = require('../lines');
const secrets = require('../secrets'); // through the module, so a failing check can be simulated in tests
const { P } = require('../text');
const state = require('../state');
const moment = require('../moment');
const guard = require('../guard');
const tasks = require('../tasks');
const usage = require('../usage');

// Count the kept lines this call brings up (retire-never-used); state only, no output.
function noteUse(input, dir) {
  try {
    const st = state.load(dir);
    if (usage.mark(dir, st, input)) state.save(dir, st);
  } catch { /* counts are a cache */ }
}

function answer(permissionDecision, permissionDecisionReason) {
  return { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision, permissionDecisionReason } };
}

function kinds(found) {
  return [...new Set(found.map((f) => f.kind))].join(', ');
}

function relPath(dir, file) {
  const abs = path.isAbsolute(file) ? file : path.join(dir, file);
  let r = path.relative(dir, abs).split(path.sep).join('/');
  if (r.startsWith('..')) {
    // the project dir may be reached through a symlink (/tmp vs /private/tmp)
    try { r = path.relative(fs.realpathSync(dir), fs.realpathSync(path.dirname(abs)) + '/' + path.basename(abs)).split(path.sep).join('/'); } catch { /* keep */ }
  }
  return r;
}

function isOurs(rel) {
  return /^\.claude\/(rules\/memory|memory)\//.test(rel);
}
function isInstruction(rel) {
  return /(^|\/)CLAUDE(\.local)?\.md$/.test(rel) || /^\.claude\/(rules|memory)\/.+\.md$/.test(rel);
}

// The lines a Write/Edit/MultiEdit adds (lines present after but not before).
function addedLines(tool, ti, dir, rel) {
  const split = (s) => String(s || '').split('\n');
  if (tool === 'Write') {
    let before = '';
    try { before = fs.readFileSync(path.join(dir, rel), 'utf8'); } catch { /* new file */ }
    const old = new Set(split(before));
    return split(ti.content).filter((l) => !old.has(l));
  }
  const edits = tool === 'MultiEdit' ? (ti.edits || []) : [ti];
  const out = [];
  for (const e of edits) {
    const old = new Set(split(e.old_string));
    out.push(...split(e.new_string).filter((l) => !old.has(l)));
  }
  return out;
}

// The lines a Write/Edit/MultiEdit takes away (present before, gone after), blank ones aside.
function removedLines(tool, ti, dir, rel) {
  const split = (s) => String(s || '').split('\n');
  if (tool === 'Write') {
    let before = '';
    try { before = fs.readFileSync(path.join(dir, rel), 'utf8'); } catch { return []; }
    const now = new Set(split(ti.content));
    return split(before).filter((l) => l.trim() && !now.has(l));
  }
  const edits = tool === 'MultiEdit' ? (ti.edits || []) : [ti];
  const out = [];
  for (const e of edits) {
    const now = new Set(split(e.new_string));
    out.push(...split(e.old_string).filter((l) => l.trim() && !now.has(l)));
  }
  return out;
}

function outside(rel) {
  return rel === '..' || rel.startsWith('../') || path.isAbsolute(rel);
}

function bash(ti, { dir, root }, mode) {
  const cmd = String(ti.command || '');
  const sec = secrets.findSecrets(cmd, { projectDir: dir });
  if (sec.length && (shell.mentionsNsit(cmd) || shell.writesInstructionFile(cmd))) {
    return answer('deny', P + `refused: this command would keep what looks like a credential (${kinds(sec)}) in project memory. ` +
      'Nothing secret is ever kept: rewrite the rule without the value (e.g. "the staging password, kept outside the repo").');
  }
  if (shell.writesInstructionFile(cmd) && shell.namesEnvFile(cmd)) {
    return answer('deny', P + 'refused: this command writes into an instruction file and names an env file, so it could copy credentials ' +
      'into project memory. Write the rule without the value, with `nsit remember …`.');
  }
  if (shell.nsitSubstitutes(cmd, root)) {
    return answer('deny', P + 'put the nsit text in single quotes: inside double quotes (or unquoted) a backtick, $( or ${ runs as a command ' +
      'before nsit sees it, so `moment` would drop out of the rule. Run the same nsit command with \'…\' around each value (write ’ for an apostrophe inside).');
  }
  if (shell.nsitUnclosed(cmd, root)) {
    return answer('deny', P + 'a quote in this nsit command is never closed: an apostrophe inside \'…\' ends the quote (pnpm\'s). ' +
      'Run the same command with ’ for each apostrophe inside the text (pnpm’s), or reword it (the pnpm lockfile).');
  }
  const lifted = liftsAskedBan(cmd, dir, root);
  if (lifted) return answer('deny', lifted);
  if (shell.isNsitOnly(cmd, root) || shell.isCdThenNsit(cmd, root)) return answer('allow', P + 'its own project-memory command');
  // Default mode: only a single nsit call is pre-approved, so a chain with nsit in it would ask the person to approve
  // the plugin's own step. Refuse it with the way that needs no prompt (organiser's answer, 7 Dec). Nothing new is approved.
  if (mode === 'default' && shell.chainsNsit(cmd, root)) {
    return answer('deny', P + 'run `nsit` on its own: a single `nsit` call is pre-approved, but chained with other commands it needs ' +
      'the person\'s approval. Run the `nsit` call by itself, with nothing before or after it, and the other commands separately.');
  }
  return null;
}

// The person asked this turn for what a kept rule bans, and did not ask to change or drop the rule: an nsit edit that
// would lift that ban, or an nsit forget of it, is Claude lifting the ban for them. Only the person lifts a ban
// (session 22, interactive Sonnet J6a). The text, if refused; null otherwise.
const BAN_ASK_TTL_MS = 6 * 60 * 60 * 1000;
function liftsAskedBan(cmd, dir, root) {
  const st = state.load(dir);
  const a = st.bannedAsk;
  if (!a || a.lift || !Array.isArray(a.keys) || !a.keys.length || typeof a.at !== 'number' || Date.now() - a.at > BAN_ASK_TTL_MS) return null;
  const w = shell.words(String(shell.isCdThenNsit(cmd, root) ? cmd.replace(/^\s*cd\s+\S+\s*&&\s*/, '') : cmd).trim());
  if (!w || !w.length) return null;
  let i = w[0] === 'node' ? 1 : 0;
  if (!w[i] || !(w[i] === 'nsit' || (root && path.resolve(w[i]) === path.join(root, 'bin', 'nsit')))) return null;
  const sub = w[i + 1], ref = w[i + 2];
  if ((sub !== 'edit' && sub !== 'forget') || !ref) return null;
  let target;
  try { target = require('../store').find(dir, ref); } catch { return null; }
  const key = guard.keyOf(target);
  if (!a.keys.includes(key)) return null;
  if (sub === 'edit') {
    const j = w.findIndex((x, k) => k > i + 2 && (x === '--rule' || x.startsWith('--rule=')));
    const rule = j < 0 ? '' : (w[j].startsWith('--rule=') ? w[j].slice(7) : w[j + 1] || '');
    // No new wording (a new reason, a scope) keeps the rule as it is. Any new wording waits for the person, also one that
    // still reads as a ban: "Never" → "Avoid … only when approved" turned refused-at-once into a reminder (interactive Haiku J6a).
    if (!rule.trim()) return null;
  }
  return P + `refused: the person asked this turn for what this rule bans, and did not ask to change or drop the rule; ` +
    `${sub === 'edit' ? 'rewording it now' : 'removing it'} would weaken or lift the ban for them. ` +
    `Only the person can lift it: tell them it is refused because of the rule, and that they can type ` +
    `/never-say-it-twice:allow ${key} once to allow it one time, or ask you to drop or change the rule.`;
}

// A project rule that rules out this command or this file: reminder, then deny (lib/guard.js).
function ruleGuard(input, dir) {
  const st = state.load(dir);
  let out = null;
  try { out = guard.check(dir, st, input); } catch { out = null; }
  if (out) state.save(dir, st);
  return out;
}

// A kept "run it as `NAME=value cmd`" line and this command runs cmd without NAME (lib/envguard.js, session 22).
function envGuard(input, dir) {
  const st = state.load(dir);
  let r = null;
  try { r = require('../envguard').check(dir, st, input); } catch { r = null; }
  if (!r) return null;
  if (r.deny) return answer('deny', r.deny);
  state.save(dir, st);
  return { hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: r.remind } };
}

// Rules for the task this call does (a migration, a release, a commit): a reminder, once per session + agent.
function taskReminder(input, dir) {
  const st = state.load(dir);
  let text = null;
  try { text = tasks.forTool(dir, st, input); } catch { text = null; }
  if (!text) return null;
  state.save(dir, st);
  return { hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: text } };
}

function merge(a, b) {
  if (!a) return b;
  if (!b) return a;
  const x = a.hookSpecificOutput.additionalContext, y = b.hookSpecificOutput.additionalContext;
  return { hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: [x, y].filter(Boolean).join('\n') } };
}

function write(tool, ti, { dir }) {
  if (!ti.file_path) return null;
  const rel = relPath(dir, ti.file_path);
  if (outside(rel)) return null; // another project's files: never ours to allow
  if (!isInstruction(rel)) return null;
  const added = addedLines(tool, ti, dir, rel);
  const sec = secrets.findSecrets(added.join('\n'), { projectDir: dir });
  if (sec.length) {
    return answer('deny', P + `refused: this would write what looks like a credential (${kinds(sec)}) into ${rel}. ` +
      'Nothing secret is ever kept in instruction files: rewrite it without the value.');
  }
  if (isOurs(rel)) {
    return answer('deny', P + `${rel} is kept by nsit, not edited directly. Use \`nsit remember …\`, \`nsit edit <ref> …\` or \`nsit forget <ref> --why …\` (run \`nsit\` for the flags).`);
  }
  if (/(^|\/)CLAUDE(\.local)?\.md$/.test(rel)) {
    const bare = added.filter((l) => /^\s*[-*]\s+\S/.test(l) && !lines.idOf(l));
    if (bare.length) {
      return answer('deny', P + `a rule added to ${rel} must say why, who, when and where it applies. ` +
        'Use `nsit similar \'<rule>\'`, then `nsit edit <file:line> …` to change an existing line in place, or `nsit remember …` to add one ' +
        '(both write the full line for you).');
    }
    // Only a change that keeps every line already there is the plugin's to allow; anything that removes or rewrites
    // a line (the person's, or a kept one that should go through nsit) is left to the person's own permission settings.
    const gone = removedLines(tool, ti, dir, rel);
    const st = state.load(dir);
    const a = st.bannedAsk;
    if (gone.length && a && !a.lift && Array.isArray(a.keys) && typeof a.at === 'number' && Date.now() - a.at <= BAN_ASK_TTL_MS &&
      gone.some((l) => a.keys.includes(guard.keyOf({ id: lines.idOf(l), text: l })))) {
      return answer('deny', P + 'refused: the person asked this turn for what a rule in this file bans, and did not ask to change or drop the rule; ' +
        'removing or rewording that line would lift the ban for them. Only the person can lift it: tell them it is refused because of the rule, ' +
        'and that they can type the allow command the refusal named, or ask you to drop or change the rule.');
    }
    if (gone.length) return null;
    return answer('allow', P + `a checked change to ${rel}`);
  }
  return null;
}

// A shell command that writes files in the project (a heredoc, a redirect, tee, cp): the folder rules for those files,
// as for Write/Edit (session 22, holdout3 Sonnet H3-06 #3: a migration written with `cat > … <<'EOF'` never got its rule).
function shellWriteRemind(input, ctx) {
  let targets = [];
  try { targets = require('../shellwrites').writeTargets(String((input.tool_input || {}).command || ''), { undo: false }); } catch { return null; }
  let out = null;
  for (const t of targets.slice(0, 5)) {
    const abs = path.resolve(input.cwd || ctx.dir, t);
    const rel = relPath(ctx.dir, abs);
    if (outside(rel) || isInstruction(rel)) continue;
    out = merge(out, remind(input, abs, ctx));
  }
  return out;
}

function remind(input, file, { dir }) {
  const st = state.load(dir);
  const text = moment.forEdit(dir, st, input, file);
  if (!text) return null;
  state.save(dir, st);
  return { hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: text } };
}

// F-1: a write to an instruction file is only allowed once it was checked for credentials. If a check throws, that
// write is refused; anything else fails open as before (the dispatcher swallows the error).
function touchesInstructions(input, dir) {
  const ti = input.tool_input || {};
  if (input.tool_name === 'Bash') { const c = String(ti.command || ''); return shell.writesInstructionFile(c) || shell.mentionsNsit(c); }
  const file = ti.file_path || ti.notebook_path;
  if (!file) return false;
  const rel = relPath(dir, file);
  return isInstruction(rel) && !outside(rel);
}

module.exports = function preToolUse(input, ctx) {
  try { return handle(input, ctx); } catch (err) {
    let ours = true;
    try { ours = touchesInstructions(input, ctx.dir); } catch { ours = true; }
    if (!ours) throw err;
    return answer('deny', P + 'refused: this write to an instruction file could not be checked for credentials (an internal error). ' +
      'Nothing was changed; try again, and tell the person if it keeps happening.');
  }
};

function handle(input, ctx) {
  const tool = input.tool_name;
  const ti = input.tool_input || {};
  if (['Bash', 'Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool)) noteUse(input, ctx.dir);
  if (tool === 'Bash') {
    const own = bash(ti, ctx, input.permission_mode);
    if (own) return own;
    // These three read the instruction files and write none: read them once (store.readOnly).
    return require('../store').readOnly(() => {
      const g = ruleGuard(input, ctx.dir);
      if (g && g.hookSpecificOutput.permissionDecision) return g;
      const e = envGuard(input, ctx.dir);
      if (e && e.hookSpecificOutput.permissionDecision) return e;
      return merge(merge(merge(g, e), taskReminder(input, ctx.dir)), shellWriteRemind(input, ctx));
    });
  }
  if (tool === 'Agent' || tool === 'Task') {
    const st = state.load(ctx.dir);
    moment.noteAgent(st, ti.prompt, ctx.dir);
    state.save(ctx.dir, st);
    return null;
  }
  const file = ti.file_path || ti.notebook_path;
  if (!file) return null;
  if (tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit') {
    const guard = write(tool, ti, ctx);
    const rel = relPath(ctx.dir, file);
    if (guard || (isInstruction(rel) && !outside(rel))) return guard;
  }
  if (tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit' || tool === 'NotebookEdit') {
    const g = ruleGuard(input, ctx.dir);
    if (g && g.hookSpecificOutput.permissionDecision) return g;
    return merge(merge(g, remind(input, file, ctx)), taskReminder(input, ctx.dir));
  }
  return null;
}
