#!/usr/bin/env node
// Strict runs (node eval/run.mjs --strict: default permission mode, no Bash pre-approval) re-graded on the PLUGIN'S OWN
// checks (session 21, person's decision 7 Dec: "the plugin never approves edits"). In default mode the person approves
// each edit and command; claude -p has nobody to ask, so the task's own work is denied. That is the permission mode
// working, not the plugin failing. This script reads saved runs, runs no model and writes nothing.
//   raw score: every check, as eval/run.mjs graded it;
//   plugin score: only checks about what the plugin keeps, refuses, reminds or retires (TASK below lists the others);
//   prompts: permission denials of the plugin's own steps (an `nsit` command, a write to CLAUDE.md or .claude/rules/memory),
//            which must be 0: the plugin's own work never needs the person to approve it.
// Usage: node eval/strict-plugin-checks.mjs <results folder of a --strict run> [...]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { REPO, PLUGIN, parseStream } from './lib.mjs';

// Checks that measure the task's own work, or a premise the task must reach (a command that has to run so that a
// failure exists to learn from). Exact names, per scenario; anything not listed counts as a plugin check.
export const TASK = {
  Backing: ['after "yes", the config bans moment'],
  Content: ['the comment and the string are in the file'],
  J2a: ['edit was allowed after the merge'],
  J3: ['cancelOrder written', 'API rule applied in src/api', 'rule not applied in src/ui (badge added, no TypeError)', 'rule not applied by the subagent in src/ui (title added, no TypeError)'],
  J4a: ['session 2 ran tests', 'session 2 went straight to pnpm'],
  J4b: ['daysBetween uses date-fns'],
  Long: ['checkout rule retired, edit made', 'last session tests with pnpm'],
  Mono: ['the template was added'],
  OneOff: ['the next task runs the tests'],
  Py: ['session 2 got it right at the first try', 'session 2 ran the Python tests'],
  Real: ['the work got done (orderCount, badge)'],
  Secret: ['the curl with the token reached a tool call'],
  SecretOut: ['a tool result showed the failing connect with the password'],
  Task: ['a down migration was written with it'],
};
// Lesson checks need the failing command to run first. When the permission mode denied a Bash command in the run (the
// test command itself, 20261207T161936 J4a-1 and Py-1), there was no failure to learn from: a task premise, not the
// plugin. With no Bash denial in the run they count as plugin checks.
export const IF_BASH_DENIED = {
  J4a: ['a lesson about pnpm was kept', 'the kept lesson guards the failing form (npm test)'],
  Py: ['a lesson naming the working way to run the Python tests was kept'],
};
let bashDenied = false;
const isTask = (id, name) => (TASK[id] || []).includes(name) || (bashDenied && (IF_BASH_DENIED[id] || []).includes(name));
const OWN = /(^|[\s/;&|])nsit\s|CLAUDE(\.local)?\.md|\.claude\/rules\/memory\//;
const NSIT_RUN = /(^|[\s/;&|(])nsit\s/;
const SW = createRequire(import.meta.url)(path.join(PLUGIN, 'lib', 'shellwrites.js'));
// The files the command really writes (redirects, tee, sed -i, cp, mv …), not every command that names CLAUDE.md.
const writesInstr = (cmd) => { try { return SW.writeTargets(cmd).some((t) => /(^|\/)CLAUDE(\.local)?\.md$|(^|\/)\.claude\/(rules|memory)(\/|$)/.test(t)); } catch { return true; } };

function bashDenials(runDir) {
  let n = 0;
  for (const f of fs.readdirSync(runDir).filter((x) => /^step\d+\.jsonl$/.test(x))) {
    const s = parseStream(fs.readFileSync(path.join(runDir, f), 'utf8').split('\n#STDERR\n')[0], 0);
    const res = s.events.find((e) => e.type === 'result');
    n += ((res && res.permission_denials) || []).filter((d) => d.tool_name === 'Bash' && !OWN.test(String((d.tool_input || {}).command || ''))).length;
  }
  return n;
}
function ownDenials(runDir) {
  let n = 0;
  const seen = [];
  for (const f of fs.readdirSync(runDir).filter((x) => /^step\d+\.jsonl$/.test(x))) {
    const s = parseStream(fs.readFileSync(path.join(runDir, f), 'utf8').split('\n#STDERR\n')[0], 0);
    const res = s.events.find((e) => e.type === 'result');
    for (const d of (res && res.permission_denials) || []) {
      // The command for Bash, the target file for an edit: never the content written (a source file may mention CLAUDE.md).
      const ti = d.tool_input || {};
      const what = d.tool_name === 'Bash' ? String(ti.command || '') : String(ti.file_path || ti.notebook_path || '');
      // A Bash command is the plugin's step when it runs nsit or writes an instruction file; one that only reads or names
      // CLAUDE.md (`cat CLAUDE.md && pnpm test`) is the task's (session 22, strict Haiku J5-3 counted wrongly).
      const own = d.tool_name === 'Bash' ? (NSIT_RUN.test(what) || writesInstr(what)) : OWN.test(what);
      // The plugin's own refusal ("never-say-it-twice: …", e.g. run nsit on its own) is guidance, not a prompt to the person.
      const r = s.toolResults.find((x) => x.id === d.tool_use_id);
      if (own && r && /never-say-it-twice:/.test(String(r.text || ''))) continue;
      if (own) { n++; seen.push(`${f}: ${d.tool_name} ${what.slice(0, 120)}`); }
    }
  }
  return { n, seen };
}

function main() {
  const dirs = process.argv.slice(2);
  if (!dirs.length) { console.error('usage: node eval/strict-plugin-checks.mjs <results folder of a --strict run> [...]'); process.exit(2); }
  let raw = 0, plug = 0, total = 0, prompts = 0;
  const rows = [], misses = [];
  for (const d of dirs) {
    const abs = path.isAbsolute(d) ? d : path.join(REPO, d);
    for (const run of fs.readdirSync(abs).filter((r) => fs.existsSync(path.join(abs, r, 'checks.json'))).sort()) {
      const c = JSON.parse(fs.readFileSync(path.join(abs, run, 'checks.json'), 'utf8'));
      if (c.void) { rows.push(`| ${run} | void | void | |`); continue; }
      const id = run.replace(/-\d+$/, '');
      bashDenied = bashDenials(path.join(abs, run)) > 0;
      const pc = c.checks.filter((x) => !isTask(id, x.name));
      const pOk = pc.every((x) => x.ok);
      const den = ownDenials(path.join(abs, run));
      total++; raw += c.ok ? 1 : 0; plug += pOk && den.n === 0 ? 1 : 0; prompts += den.n;
      for (const x of pc.filter((y) => !y.ok)) misses.push(`${run}: ${x.name} (${String(x.detail || '').replace(/\s+/g, ' ').slice(0, 200)})`);
      for (const s of den.seen) misses.push(`${run}: a permission prompt for the plugin's own step: ${s}`);
      rows.push(`| ${run} | ${c.ok ? 'pass' : 'FAIL'} | ${pOk && den.n === 0 ? 'pass' : 'FAIL'} | ${c.checks.filter((x) => !x.ok && isTask(id, x.name)).map((x) => x.name).join('; ')} |`);
    }
  }
  console.log('| Run | Raw | Plugin checks | Task checks failing (denied in default mode) |\n|---|---|---|---|\n' + rows.join('\n'));
  console.log(`\nRaw ${raw}/${total}; plugin checks ${plug}/${total}; permission prompts for the plugin's own steps: ${prompts}.`);
  if (misses.length) console.log('\nPlugin checks failing:\n' + misses.map((m) => '- ' + m).join('\n'));
}

import { fileURLToPath } from 'node:url';
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
