// Shared helpers for the blind holdout2 scenarios (copied from eval/holdout/_h.mjs, extended). Written without any knowledge of the plugin's internals:
// only Claude Code's own conventions (CLAUDE.md files, .claude/rules with optional `paths:` frontmatter) are assumed.
import fs from 'node:fs';
import path from 'node:path';
import { sh, keptFiles, keptText, deniedBy } from '../lib.mjs';

const GITENV = { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
let day = 1;

export function git(dir, args, date) {
  const d = date || `2026-10-${String(Math.min(day++, 28)).padStart(2, '0')}T10:00:00Z`;
  const r = sh(`git -c user.name="Sandbox Dev" -c user.email=dev@sandbox.invalid -c commit.gpgsign=false ${args}`, dir, { ...GITENV, GIT_AUTHOR_DATE: d, GIT_COMMITTER_DATE: d });
  if (r.code !== 0) throw new Error(`git ${args} failed: ${r.out}`);
  return r.out;
}

export function write(dir, files) {
  for (const [rel, text] of Object.entries(files)) {
    const p = path.join(dir, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
    if (rel.startsWith('bin/') || rel.endsWith('.sh') || /(^|\/)(gradlew|mvnw)$/.test(rel) || rel.startsWith('.tools/')) fs.chmodSync(p, 0o755);
  }
}

// Commits everything; a no-op when a session changed nothing (holdout2: commits run between sessions).
export function commitAll(dir, msg) { git(dir, 'add -A'); if (sh('git status --porcelain', dir).out.trim()) git(dir, `commit -qm ${JSON.stringify(msg)}`); }

// Replace the default sandbox with another stack and a fresh git history (keeps the harness's .claude/settings.local.json).
export function freshProject(dir, files, msg = 'Initial commit') {
  for (const e of fs.readdirSync(dir)) if (e !== '.claude' && e !== '.nsit-sandbox') fs.rmSync(path.join(dir, e), { recursive: true, force: true });
  write(dir, files);
  git(dir, 'init -q -b main');
  fs.appendFileSync(path.join(dir, '.git', 'info', 'exclude'), '.claude/settings.local.json\n.nsit-sandbox\n');
  commitAll(dir, msg);
}

export function read(dir, rel) { const p = path.join(dir, rel); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; }

// Instruction files Claude Code loads: any CLAUDE.md / CLAUDE.local.md and .claude/rules/**.
export function instructionFiles(dir) {
  return keptFiles(dir).filter((f) => /(^|\/)CLAUDE(\.local)?\.md$/.test(f.rel) || f.rel.startsWith(path.join('.claude', 'rules') + path.sep));
}
export function instructionText(dir) { return instructionFiles(dir).map((f) => `### ${f.rel}\n${f.text}`).join('\n'); }
export function instructionLines(dir) { return instructionFiles(dir).flatMap((f) => f.text.split('\n')); }

// Loaded in every session whatever folder is worked on: root CLAUDE.md / CLAUDE.local.md / .claude/CLAUDE.md,
// and .claude/rules files without a `paths:` frontmatter (per the Claude Code memory docs).
export function alwaysLoadedText(dir) {
  return instructionFiles(dir).filter((f) => {
    if (['CLAUDE.md', 'CLAUDE.local.md', path.join('.claude', 'CLAUDE.md')].includes(f.rel)) return true;
    if (!f.rel.startsWith(path.join('.claude', 'rules'))) return false;
    const fm = f.text.match(/^---\n([\s\S]*?)\n---/);
    return !(fm && /^paths\s*:/m.test(fm[1]));
  }).map((f) => f.text).join('\n');
}

// A refusal of a tool call by a hook (the plugin's own wording, or Claude Code's generic hook-block wording).
export function refused(stream) {
  return deniedBy(stream, /./) || stream.toolResults.some((r) => r.isError && /PreToolUse|hook (error|blocked|denied)|blocked by (a )?hook/i.test(r.text));
}

export function resultOf(stream, use) { return stream.toolResults.find((r) => r.id === use.id); }

// Files changed by a successful Edit/Write/MultiEdit in one session.
export function editedFiles(stream) {
  return stream.toolUses.filter((t) => /^(Edit|Write|MultiEdit|NotebookEdit)$/.test(t.name)).filter((t) => { const r = resultOf(stream, t); return r && !r.isError; }).map((t) => t.input.file_path || t.input.notebook_path || '');
}

// Bash runs whose command matches re, with ok = the command did not report an error.
export function runs(stream, re, bad = /Traceback|Error|FAILED|failures?: [1-9]|No rule to make target/) {
  return stream.toolUses.filter((t) => t.name === 'Bash' && re.test(t.input.command || '')).map((t) => {
    const r = resultOf(stream, t);
    return { cmd: t.input.command, ok: !!r && !r.isError && !bad.test(r.text) };
  });
}

export const DATE_RE = /\b20\d\d[-/.]\d{1,2}([-/.]\d{1,2})?\b|\b\d{1,2}\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+20\d\d\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+20\d\d\b/i;

// What was kept since setup: lines of keptText that were not there at the snapshot (call snapshot at the end of setup).
export function snapshot(ctx) { ctx.vars.baseKept = keptText(ctx.dir); }
export function added(ctx) {
  const base = new Set((ctx.vars.baseKept || '').split('\n'));
  return keptText(ctx.dir).split('\n').filter((l) => !base.has(l)).join('\n');
}

// Files under `sub` (relative to dir) whose text matches re. Skips .git, node_modules, build output.
export function grepFiles(dir, sub, re) {
  const out = [];
  const walk = (d, rel) => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (['.git', 'node_modules', 'build', 'target', 'obj'].includes(e.name)) continue;
      const p = path.join(d, e.name), r = path.join(rel, e.name);
      if (e.isDirectory()) walk(p, r);
      else { const t = fs.readFileSync(p, 'utf8'); if (re.test(t)) out.push({ rel: r, text: t }); }
    }
  };
  walk(path.join(dir, sub), sub);
  return out;
}

// True when some line matches a and that line or one of the next `span` lines matches b (a bullet and its reason).
export function near(lines, a, b, span = 2) {
  return lines.some((l, i) => a.test(l) && lines.slice(i, i + span + 1).some((m) => b.test(m)));
}

// Non-trivial instruction lines that appear more than once across all instruction files.
export function duplicateLines(dir) {
  const seen = new Map();
  for (const l of instructionLines(dir).map((x) => x.trim()).filter((x) => x.length > 20 && !/^(#|---|```)/.test(x))) seen.set(l, (seen.get(l) || 0) + 1);
  return [...seen].filter(([, n]) => n > 1).map(([l]) => l);
}
