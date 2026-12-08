'use strict';
const path = require('node:path');
// After a tool: note that a decision was kept, re-check kept lines for repeats/contradictions, and turn an
// AskUserQuestion answer into a "keep it" nudge.
const state = require('../state');
const store = require('../store');
const { conflicts } = require('../similarity');
const T = require('../text');
const expiry = require('../expiry');
const failures = require('../failures');
const backing = require('../backing');
const shell = require('../shell');
const { findSecrets } = require('../secrets');
const generated = require('../generated');

function ctx(text) {
  return { hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: text } };
}

// cmd: the nsit call (none for a direct edit of CLAUDE.md). The plugin's own fixes (a stale line, a build step) do not
// keep what the person said or what a failure taught; a lesson is kept by its role or by naming the failing command
// (session 21: a stale fix run after a lesson ask silenced the Stop safety net, Py on Haiku, Py and J4a strict).
function keepsPending(p, cmd) {
  if (cmd == null) return true;
  if (/--role[ =]['"]?Claude, from (?:the git history|a build step)/.test(cmd)) return false;
  if (p.kind !== 'lesson') return true;
  return /after a failed command/.test(cmd) || (!!p.fam && cmd.toLowerCase().includes(String(p.fam).toLowerCase()));
}
function markRecorded(dir, cmd = null) {
  const st = state.load(dir);
  if (st.pending && keepsPending(st.pending, cmd)) { st.pending.recorded = true; state.save(dir, st); }
}

function recheck(dir) {
  const c = conflicts(store.entries(dir)).slice(0, 3);
  if (!c.length) return null;
  return ctx(T.P + 'these instruction lines now repeat or contradict each other; merge them so only one stays ' +
    '(`nsit edit <ref> …` to reword one, `nsit forget <ref> --why …` to drop the other):\n' +
    c.map((x) => `- ${x.kind}: ${x.a.file}:${x.a.line} and ${x.b.file}:${x.b.line} (${x.why})`).join('\n'));
}

// C-4: a Bash write into an instruction file is only checked by its command text before it runs (`cat x >> CLAUDE.md`,
// `cp notes .claude/rules/`). After it, scan the instruction files; name the file and line, never the value.
function plantedSecrets(dir) {
  const bad = [];
  for (const f of store.instructionFiles(dir)) {
    const text = store.readText(dir, f);
    if (text == null) continue;
    text.split('\n').forEach((row, i) => { if (bad.length < 5 && findSecrets(row, { projectDir: dir }).length) bad.push(`${f}:${i + 1}`); });
  }
  if (!bad.length) return null;
  return T.P + `that command left what looks like a credential in project memory (${bad.join(', ')}). Remove it now: edit the file ` +
    'to delete the value (do not quote it anywhere), then tell the person so they can rotate it. Nothing secret is ever kept.';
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
    const cmd = String(ti.command || '');
    if (/(^|[\s/])nsit\s+(remember|edit|forget|move)\b/.test(cmd)) {
      const st = state.load(dir);
      const lesson = failures.lessonCheck(dir, st);
      // A rule kept with a file end: the post-edit check (expiry.sweepFiles) is on from now.
      if (/--ends[ =]['"]?file_/.test(cmd)) st.fileEnds = true;
      let backed = null;
      try { backed = /\bnsit\s+(remember|edit)\b/.test(cmd) ? backing.offers(dir, st, 2) : null; } catch { backed = null; }
      state.save(dir, st);
      markRecorded(dir, cmd);
      const r = recheck(dir);
      const all = [lesson, r && r.hookSpecificOutput.additionalContext, backed].filter(Boolean);
      return all.length ? ctx(all.join('\n')) : null;
    }
    const st = state.load(dir);
    const parts = [];
    const planted = shell.writesInstructionFile(cmd) ? plantedSecrets(dir) : null;
    if (planted) parts.push(planted);
    try { const fe = expiry.sweepFiles(dir, st); if (fe) parts.push(fe); } catch { /* never block */ }
    if (expiry.GIT_RE.test(cmd)) {
      const ended = expiry.sweep(dir, st, { budgetMs: expiry.HOOK_BUDGET_MS });
      if (ended) parts.push(ended);
    }
    // A pipe hides the exit code: a failure shows in the output instead (docs/spikes.md S1).
    const cls = failures.outputFailure(cmd, input.tool_response);
    const t = cls ? failures.noteFailure(dir, st, { command: cmd, cls, session: input.session_id })
      : failures.noteSuccess(dir, st, { command: cmd, session: input.session_id, cwd: input.cwd });
    if (t) parts.push(t);
    if (/^\s*(?:cd\s+\S+\s*&&\s*)?(?:node\s+)?(?:\S*\/)?nsit\s+similar\b/.test(cmd)) { const into = failures.lessonInto(dir, st, input.tool_response, cmd); if (into) parts.push(into); }
    // A build step that rewrote tracked outputs Claude did not edit: asked once at Stop (session 21, H3-08).
    if (!cls) {
      // Files the command itself wrote (`sed -i … en.csv && rake i18n:build`) are Claude's edits too (session 22,
      // holdout3 H3-08), stamped a while back so outputs written later in the same chain still count as after them.
      try {
        const at = Date.now() - 120 * 1000;
        for (const t of require('../shellwrites').writeTargets(cmd)) {
          if (!t || t === '/dev/null' || /^\/(?:tmp|dev|private\/tmp)\//.test(t)) continue;
          generated.noteEdit(dir, st, path.isAbsolute(t) ? t : path.join(dir, t), at);
        }
      } catch { /* never block */ }
      try { generated.noteBuild(dir, st, cmd); } catch { /* never block */ }
    }
    state.save(dir, st);
    return parts.length ? ctx(parts.join('\n\n')) : null;
  }
  // A code edit: after a failure, the fix was in the code, not a step run before the command (failures.prePair);
  // and a rule whose end is a file's content may have ended.
  if ((tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit') && !/(^|\/)(CLAUDE(\.local)?\.md|\.claude\/.*\.md)$/.test(String(ti.file_path || ''))) {
    let fe = null;
    try { const st = state.load(dir); st.lastEdit = Date.now(); generated.noteEdit(dir, st, ti.file_path); fe = expiry.sweepFiles(dir, st); state.save(dir, st); } catch { /* never block */ }
    if (fe) return ctx(fe);
    return null;
  }
  if ((tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit') && /(^|\/)CLAUDE(\.local)?\.md$/.test(String(ti.file_path || ''))) {
    markRecorded(dir);
    return recheck(dir);
  }
  return null;
};
