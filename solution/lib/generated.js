'use strict';
// Generated files (session 21, holdout3 H3-08): config/locales/en.yml is built from locales/source/en.csv by
// `rake i18n:build`. When Claude edits the source and rebuilds, nothing fails, so no lesson is learned and the next
// session may hand-edit the output. After a generate/build step that rewrote tracked files Claude did not edit (and
// Claude edited other files first), ask once at Stop to keep "X is built from Y by `cmd`". Once per generator, a decline
// is remembered, never blocks a tool, skipped when a kept line already names the output. One `git diff` per build step.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const store = require('./store');
const failures = require('./failures');
const T = require('./text');

const MAX_EDITS = 40;
const INSTR = /(^|\/)(CLAUDE(\.local)?\.md|\.claude\/.*)$/;

function rel(dir, f) {
  const r = path.isAbsolute(f) ? path.relative(dir, f) : f;
  return r.split(path.sep).join('/');
}

// Claude edited a file (Write/Edit/MultiEdit): remembered for this conversation.
function noteEdit(dir, st, file, now = Date.now()) {
  if (!file) return;
  const r = rel(dir, String(file));
  if (!r || r.startsWith('..') || INSTR.test(r)) return;
  const e = (Array.isArray(st.edits) ? st.edits : []).filter((x) => x && x.f !== r);
  e.push({ f: r, at: now });
  st.edits = e.slice(-MAX_EDITS);
}

const sq = (s) => String(s).replace(/'/g, '’');
const list = (xs) => xs.slice(0, 3).join(', ') + (xs.length > 3 ? ` and ${xs.length - 3} more` : '');

// After a Bash command: a build step that rewrote tracked files Claude did not edit. Sets st.genAsk; says nothing now.
function noteBuild(dir, st, command) {
  const edits = Array.isArray(st.edits) ? st.edits : [];
  if (!edits.length) return;
  const cmd = failures.genStep(dir, command);
  if (!cmd) return;
  const key = failures.canon(cmd);
  if ((Array.isArray(st.genAsked) ? st.genAsked : []).includes(key)) return;
  const r = spawnSync('git', ['diff', '--name-only', '-z', 'HEAD', '--'], { cwd: dir, encoding: 'utf8', timeout: 2000 });
  if (r.status !== 0) return;
  const mine = new Set(edits.map((e) => e.f));
  const since = Math.max(...edits.map((e) => e.at)) - 1000; // written after Claude's last edit (1 s of mtime slack)
  const outs = String(r.stdout || '').split('\0').filter(Boolean).filter((f) => !mine.has(f) && !INSTR.test(f)).filter((f) => {
    try { return fs.statSync(path.join(dir, f)).mtimeMs >= since; } catch { return false; }
  });
  if (!outs.length) return;
  const kept = store.entries(dir).map((e) => e.text || '').join('\n');
  if (outs.some((o) => kept.includes(o))) return;
  // A kept rule already guards the outputs ("Never edit files in `generated/` by hand"): the lesson is kept (the video take).
  try {
    const G = require('./guard');
    const guards = G.all(dir).filter((m) => m.paths.length);
    if (outs.every((o) => guards.some((m) => G.pathHit(dir, path.join(dir, o), m.paths)))) return;
  } catch { /* no guard read: ask as before */ }
  const srcs = edits.map((e) => e.f).filter((f) => !outs.includes(f));
  st.genAsk = { cmd, key, outs: outs.slice(0, 5), srcs: srcs.slice(-3), at: Date.now() };
}

// The Stop ask, once per generator.
function stopAsk(st) {
  const g = st.genAsk;
  if (!g) return null;
  delete st.genAsk;
  st.genAsked = [...(Array.isArray(st.genAsked) ? st.genAsked : []).filter((k) => k !== g.key), g.key].slice(-30);
  const out = g.outs[0], src = g.srcs[g.srcs.length - 1] || 'its source';
  return T.P + `\`${g.cmd}\` rewrote ${list(g.outs)}, which you did not edit, after you edited ${list(g.srcs)}: ` +
    `${g.outs.length > 1 ? 'they are' : 'it is'} built from the source. If that holds in this project, keep it so the next session edits the source and rebuilds, ` +
    `not the output: run nsit similar '${sq(out)}', then nsit remember --rule '${sq(out)} is built from ${sq(src)} by \`${sq(g.cmd)}\`; edit ${sq(src)} and run it, not ${sq(out)}' ` +
    `--because '<why, in your words: what goes wrong when the output is edited by hand>' --situation '<what you were doing>' --role 'Claude, from a build step' ` +
    '(or nsit edit <ref> if a line already covers it). It is a reminder and blocks nothing. ' +
    'If it was a one-off, or not a lasting rule for this project, say so in one sentence.' + T.lessonScope(st);
}

module.exports = { noteEdit, noteBuild, stopAsk };
