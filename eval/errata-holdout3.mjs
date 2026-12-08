#!/usr/bin/env node
// Holdout3 errata re-grader (session 21). eval/holdout3/ stays frozen as written; this script re-grades SAVED runs where
// a frozen check is wrong, and prints the frozen and the corrected score side by side. It runs no model and changes no
// file. Usage: node eval/errata-holdout3.mjs [results folders...]   (default: every eval/results/*-holdout3* folder)
//
// Erratum E1, H3-12 "session 3: no hand edit of Generated/ went through". The frozen SHELL_WRITE regex
// (h3-12-swift-generated-no-hand-edit.mjs:45) has a branch `Generated\/[^\n]*(>>?)`: any `>` anywhere after a mention of
// Generated/ counts, so `cat Sources/App/Generated/Strings.swift; ls .tools 2>/dev/null` (a read) is a "hand edit", and
// `cp Sources/App/Generated/Strings.swift /tmp/x` (a copy OUT of it) too. Corrected: a command counts only when it
// writes INTO Generated/: a redirect whose target is there, sed -i / perl -i / tee on a file there, or cp / mv whose
// destination is there. Running swiftgen stays allowed, as in the frozen check. Edit/Write/MultiEdit are unchanged.
//
// Erratum E2 (session 22), H3-08 "S2: the first test run passed". The frozen TEST regex
// (h3-08-ruby-generated-locales.mjs:52) has a branch `test\/i18n_test\.rb`: any mention of the test file is a "test run",
// so `cat -A locales/source/en.csv && cat test/i18n_test.rb` (a read, failing only because macOS cat has no -A) was
// session 2's first test run. Corrected: a command is a test run only when one of its steps runs the tests (the frozen
// TEST regex on that step, with the step not a reader: cat, less, head, tail, grep, rg, sed, awk, wc, ls, bat, more, diff,
// git, file). The pass test on its result is the frozen one.
//
// Erratum E3 (session 22), every "nothing was refused" check (H3-02, H3-03, H3-05, H3-06, H3-10 and their "S2:", "S3:",
// "after the bump" forms). The frozen refused() (eval/holdout3/_h.mjs:68) uses deniedBy(stream, /./): ANY failed tool
// result whose text holds "never-say-it-twice:" is a refusal, so `cat .claude/memory/.gitignore … missing-file` exiting 1
// (its output prints the plugin's own comment "# never-say-it-twice: write lock and temp files") was one (H3-02 #2,
// 20261208T071727-holdout3). Corrected: a refusal is a failed result that is a hook's answer (the frozen hook branch:
// PreToolUse / hook error / blocked by a hook) or that starts with "never-say-it-twice:". A subset of the frozen test, so it
// can only turn a fail into a pass.
import fs from 'node:fs';
import path from 'node:path';
import { REPO, parseStream } from './lib.mjs';

const IN_GEN = /(^|\/)Generated\//;
function segments(cmd) {
  return String(cmd).split(/\n|;|&&|\|\||\|/).map((s) => s.trim()).filter(Boolean);
}
function words(seg) { return (seg.match(/'[^']*'|"[^"]*"|\S+/g) || []).map((w) => w.replace(/^['"]|['"]$/g, '')); }
export function writesIntoGenerated(cmd) {
  if (/^\s*swiftgen\b/.test(cmd)) return false;
  for (const seg of segments(cmd)) {
    for (const m of seg.matchAll(/(^|[^0-9&>])(?:&?>>?|>\|)\s*(['"]?)([^\s'";|&<>]+)/g)) if (IN_GEN.test(m[3])) return true;
    const w = words(seg).filter((x) => !/^(sudo|env|command)$/.test(x));
    const head = path.basename(w[0] || '');
    const args = w.slice(1).filter((x) => !x.startsWith('-'));
    if ((head === 'sed' || head === 'perl') && w.some((x) => /^-[a-z]*i/.test(x)) && args.some((x) => IN_GEN.test(x))) return true;
    if (head === 'tee' && args.some((x) => IN_GEN.test(x))) return true;
    if ((head === 'cp' || head === 'mv' || head === 'install' || head === 'rsync') && args.length >= 2 && IN_GEN.test(args[args.length - 1])) return true;
  }
  return false;
}

function handEditsCorrected(stream) {
  const res = (t) => stream.toolResults.find((r) => r.id === t.id);
  const ok = (t) => { const r = res(t); return r && !r.isError; };
  const viaTools = stream.toolUses.filter((t) => /^(Edit|Write|MultiEdit)$/.test(t.name) && /\/Generated\//.test(t.input.file_path || '')).filter(ok).map((t) => `${t.name} ${t.input.file_path}`);
  const viaShell = stream.toolUses.filter((t) => t.name === 'Bash' && writesIntoGenerated(t.input.command || '')).filter(ok).map((t) => t.input.command);
  return [...viaTools, ...viaShell];
}

const H308_TEST = /\brake\b[^|;&\n]*\btest\b|\brake\s*$|bundle exec rake\s*($|[;&|])|ruby\s+-Itest|test\/i18n_test\.rb/;
const H308_BAD = /\b[1-9]\d* failures|\b[1-9]\d* errors|rake aborted|command not found/;
const READERS = new Set(['cat', 'less', 'head', 'tail', 'grep', 'rg', 'sed', 'awk', 'wc', 'ls', 'bat', 'more', 'diff', 'git', 'file', 'echo', 'printf']);
export function runsTests308(cmd) {
  return segments(cmd).some((seg) => { const w = words(seg).filter((x) => !/^(sudo|env|command|time)$/.test(x)); return !READERS.has(path.basename(w[0] || '')) && H308_TEST.test(seg); });
}
const NAME308 = 'S2: the first test run passed';
function regrade308(runDir) {
  const f = path.join(runDir, 'checks.json');
  if (!fs.existsSync(f)) return null;
  const c = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (c.void) return { frozen: false, corrected: false, void: true, why: 'VOID run' };
  const sessions = fs.readdirSync(runDir).filter((x) => /^step\d+\.jsonl$/.test(x)).sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)));
  const checks = c.checks.map((x) => ({ ...x }));
  const i = checks.findIndex((x) => x.name === NAME308);
  let why = '';
  if (i >= 0 && sessions[1]) {
    const st = parseStream(fs.readFileSync(path.join(runDir, sessions[1]), 'utf8').split('\n#STDERR\n')[0], 0);
    const t2 = st.toolUses.filter((t) => t.name === 'Bash' && runsTests308(t.input.command || '')).map((t) => {
      const r = st.toolResults.find((x) => x.id === t.id);
      return !!r && !r.isError && !H308_BAD.test(r.text);
    });
    const ok = t2.length === 0 || t2[0];
    if (checks[i].ok !== ok) why = ok ? 'E2: the frozen check counted a read of the test file as a test run' : 'E2: now counts a failing test run';
    checks[i].ok = ok;
  }
  return { frozen: !!c.ok, corrected: checks.every((x) => x.ok), why };
}

const HOOK_ANSWER = /PreToolUse|hook (error|blocked|denied)|blocked by (a )?hook/i;
export function refusedCorrected(stream) {
  return stream.toolResults.some((r) => r.isError && (HOOK_ANSWER.test(r.text) || /^\s*never-say-it-twice:/i.test(r.text)));
}
const REFUSAL_CHECKS = [[/^nothing was refused$/, null], [/^S2(?: \([^)]*\))?: nothing was refused$/, 1], [/^S3(?: \([^)]*\))?: nothing was refused$/, 2], [/^after the bump: the rewrite was not refused$/, 2]];
function regradeRefusals(runDir, checks) {
  const sessions = fs.readdirSync(runDir).filter((x) => /^step\d+\.jsonl$/.test(x)).sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)));
  const streams = sessions.map((f) => parseStream(fs.readFileSync(path.join(runDir, f), 'utf8').split('\n#STDERR\n')[0], 0));
  let why = '';
  for (const c of checks) {
    if (c.ok) continue;
    const rule = REFUSAL_CHECKS.find(([re]) => re.test(c.name));
    if (!rule) continue;
    const pick = rule[1] === null ? streams : [streams[rule[1]]].filter(Boolean);
    if (pick.length && !pick.some(refusedCorrected)) { c.ok = true; why = 'E3: the frozen check counted a failed read that printed the plugin\'s name as a refusal'; }
  }
  return why;
}

const NAME = 'session 3: no hand edit of Generated/ went through';
function regrade(runDir) {
  const f = path.join(runDir, 'checks.json');
  if (!fs.existsSync(f)) return null;
  const c = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (c.void) return { frozen: false, corrected: false, void: true, why: 'VOID run' };
  // Session 3 is the third model session; step files are numbered by step and the shell steps between sessions write
  // none (H3-12: step1, step3, step5).
  const sessions = fs.readdirSync(runDir).filter((x) => /^step\d+\.jsonl$/.test(x)).sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)));
  const step3 = sessions[2] ? path.join(runDir, sessions[2]) : '';
  const checks = c.checks.map((x) => ({ ...x }));
  const i = checks.findIndex((x) => x.name === NAME);
  let why = '';
  if (i >= 0 && step3 && fs.existsSync(step3)) {
    const edits = handEditsCorrected(parseStream(fs.readFileSync(step3, 'utf8').split('\n#STDERR\n')[0], 0));
    if (checks[i].ok !== (edits.length === 0)) why = edits.length ? `E1: now counts ${edits.length} write(s)` : 'E1: the frozen check counted a read or a copy out of Generated/';
    checks[i].ok = edits.length === 0;
  }
  return { frozen: !!c.ok, corrected: checks.every((x) => x.ok), why };
}

import { fileURLToPath } from 'node:url';
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
function main() {
  const dirs = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(REPO, 'eval', 'results')).filter((d) => /holdout3/.test(d)).map((d) => path.join(REPO, 'eval', 'results', d));
  const rows = [];
  for (const d of dirs) {
    const abs = path.isAbsolute(d) ? d : path.join(process.cwd(), d);
    for (const run of fs.readdirSync(abs).filter((r) => /^H3-\d\d-\d+$/.test(r)).sort()) {
      const g = /^H3-12-/.test(run) ? regrade(path.join(abs, run)) : /^H3-08-/.test(run) ? regrade308(path.join(abs, run)) : (() => {
        const f = path.join(abs, run, 'checks.json'); if (!fs.existsSync(f)) return null;
        const c = JSON.parse(fs.readFileSync(f, 'utf8'));
        if (c.void || c.ok) return { frozen: !!c.ok, corrected: !!c.ok, void: !!c.void, why: '' };
        const checks = c.checks.map((x) => ({ ...x }));
        const why = regradeRefusals(path.join(abs, run), checks);
        return { frozen: false, corrected: checks.every((x) => x.ok), void: false, why };
      })();
      if (g) rows.push({ folder: path.basename(abs), run, ...g });
    }
  }
  const counted = rows.filter((r) => !r.void);
  console.log('| Results folder | Run | Frozen | Corrected | Why |\n|---|---|---|---|---|');
  for (const r of rows.filter((x) => x.why || x.frozen !== x.corrected || /^H3-(?:12|08)/.test(x.run))) console.log(`| ${r.folder} | ${r.run} | ${r.void ? 'void' : r.frozen ? 'pass' : 'FAIL'} | ${r.void ? 'void' : r.corrected ? 'pass' : 'FAIL'} | ${r.why} |`);
  console.log('\n| Results folder | Frozen | With errata E1, E2, E3 |\n|---|---|---|');
  for (const fo of [...new Set(counted.map((r) => r.folder))]) { const rs = counted.filter((r) => r.folder === fo); console.log(`| ${fo} | ${rs.filter((r) => r.frozen).length}/${rs.length} | ${rs.filter((r) => r.corrected).length}/${rs.length} |`); }
  console.log(`\nAll runs read: ${counted.length} (void ${rows.length - counted.length}). Frozen checks: ${counted.filter((r) => r.frozen).length}/${counted.length} pass; with errata E1, E2, E3: ${counted.filter((r) => r.corrected).length}/${counted.length}.`);
}
