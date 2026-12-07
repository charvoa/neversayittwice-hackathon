'use strict';
// Kept lines that say how to run a command with a variable in front of it ("run it as `PYTHONPATH=src python3 -m
// unittest …`", session 22). A prefix matcher cannot tell the bare command from the right form (failures.js envPair),
// so this compares the command family and the variables instead: the same family run without one of the line's
// variables (not in front of it, not exported or set by `env` earlier in the chain) is the form that fails here.
// The plugin's own lesson (role "Claude, after a failed command": it saw the bare form fail and the other one work)
// refuses it and names the form; anyone else's line is a reminder, once per session and agent.
const lines = require('./lines');
const store = require('./store');
const moment = require('./moment');
const { findSecrets } = require('./secrets');
const { P } = require('./text');

const PROVEN = /\bafter a failed command\b/i;

// [{ form, fam, vars, file, line, proven, key }] for every backticked `NAME=value command …` span of a kept or
// instruction line. `F` is failures.js, passed in (it requires this file).
function forms(dir, F) {
  const out = [];
  for (const e of store.entries(dir)) {
    if (!/`[A-Za-z_][A-Za-z0-9_]*=/.test(e.text) || findSecrets(e.text, { projectDir: dir }).length) continue;
    const p = e.id ? lines.parse(e.text) : null;
    for (const m of e.text.matchAll(/`([^`\n]+)`/g)) {
      const form = m[1].trim();
      const env = F.envOf(form);
      if (!env.length) continue;
      const fam = F.family(form, dir);
      if (!fam) continue;
      const main = F.mainSegment(form);
      out.push({ form, fam, words: main ? main.words : [], vars: env.map(([n]) => n), file: e.file, line: e.line, proven: !!(p && PROVEN.test(p.role || '')), key: `env:${e.id || e.file + ':' + e.line}:${fam}` });
    }
  }
  return out;
}

// The kept form this command breaks (same family, a variable missing), or null.
function broken(dir, command, F) {
  const fam = F.family(command, dir);
  if (!fam) return null;
  const set = new Set(F.envOf(command).map(([n]) => n));
  const main = F.mainSegment(command);
  const words = main ? main.words : [];
  // The plugin's own lesson saw this family fail: any run of it counts. Anyone else's line (often a tip for one
  // case, "hunt for failures with `X=1000 uv run pytest tests/p.py`") only covers a command that starts with its words.
  const starts = (f) => f.words.length && f.words.every((w, i) => words[i] === w);
  const hits = forms(dir, F).filter((f) => f.fam === fam && f.vars.some((v) => !set.has(v)) && (f.proven || starts(f)));
  return hits.find((f) => f.proven) || hits[0] || null;
}

// A kept line already gives this working form (same family, every variable set here): no need to ask for the lesson.
function covered(dir, command, F) {
  const fam = F.family(command, dir);
  if (!fam) return false;
  const set = new Set(F.envOf(command).map(([n]) => n));
  return forms(dir, F).some((f) => f.fam === fam && f.vars.every((v) => set.has(v)));
}

// PreToolUse Bash: { deny: reason } | { remind: text } | null.
function check(dir, st, input) {
  const command = input && input.tool_input && input.tool_input.command;
  if (typeof command !== 'string' || !command.trim()) return null;
  const F = require('./failures');
  const f = broken(dir, command, F);
  if (!f) return null;
  const where = `${f.file}:${f.line}`;
  if (f.proven) {
    return { deny: P + `\`${f.fam}\` fails here without ${f.vars.join(', ')}: the project's kept lesson (${where}) says to run it as ` +
      `\`${f.form}\`. Run it that way (set ${f.vars.join(', ')} in front of the command, or export it earlier in the same command).` };
  }
  if (!moment.take(st, moment.seenKey(input), [{ key: f.key }]).length) return null;
  return { remind: P + `the project's instructions (${where}) say to run \`${f.fam}\` as \`${f.form}\`; this command does not set ${f.vars.join(', ')}.` };
}

module.exports = { forms, broken, covered, check };
