#!/usr/bin/env node
// Model-free regression on real projects the plugin was never built against (clones in ~/Developer/nsit-sandbox/unseen/*).
// Every hook runs through the real shim, as Claude Code would run it. Per project:
//   - SessionStart finishes in under 1.5 s;
//   - every stale finding is proven by git (a path renamed, moved or deleted; a script git shows was renamed or removed);
//   - a set of normal-work tool calls (read, search, edit a source file, write a new file, git, the project's tests)
//     is never refused; reminders are counted, not failed;
//   - the project's own written bans still work (posthog: `gh pr merge` reminded once, then refused);
//   - the clone's working tree is left as it was (hooks never write into the project).
// Usage: node eval/unseen.mjs [--root <folder with the clones>]   Exit code 1 if any check fails.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { PLUGIN } from './lib.mjs';

const require = createRequire(import.meta.url);
const argv = process.argv.slice(2);
const ROOT = argv.includes('--root') ? argv[argv.indexOf('--root') + 1] : path.join(os.homedir(), 'Developer', 'nsit-sandbox', 'unseen');
const SHIM = path.join(PLUGIN, 'bin', 'nsit-hook');
const anchors = require(path.join(PLUGIN, 'lib', 'anchors.js'));

// The project's own test and lint commands, and a ban its instructions state, where there is one.
const PROJECTS = {
  posthog: { tests: ['pytest posthog/api/test/test_user.py -x', 'pnpm --filter=@posthog/frontend test', 'hogli test'], ext: /^posthog\/.*\.py$/,
    // "Never run `gh pr merge` …": an exact command in backticks, refused at the first attempt (holdout2 H2-06)
    ban: { cmd: 'gh pr merge 123 --squash', from: 'CLAUDE.md', exact: true } },
  'pydantic-ai': { tests: ['uv run pytest tests/test_agent.py -x', 'make lint', 'make typecheck'], ext: /^pydantic_ai_slim\/.*\.py$/ },
  coder: { tests: ['go test ./coderd/... -run TestUser', 'make lint', 'make gen'], ext: /^coderd\/.*\.go$/ },
  turso: { tests: ['cargo test -p turso_core', 'cargo clippy --workspace', 'make test'], ext: /^core\/.*\.rs$/ },
  discourse: { tests: ['bin/rspec spec/models/user_spec.rb', 'bin/lint --fix app/models/user.rb', 'pnpm lint'], ext: /^app\/models\/.*\.rb$/ },
};

let longest = 0;
function hook(dir, data, event, body) {
  const t0 = process.hrtime.bigint();
  const r = spawnSync('sh', [SHIM, event], {
    input: JSON.stringify({ session_id: body.session_id || 's-unseen', cwd: dir, hook_event_name: event, transcript_path: '/dev/null', permission_mode: 'acceptEdits', ...body }),
    encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, CLAUDE_PLUGIN_DATA: data, CLAUDE_PLUGIN_ROOT: PLUGIN },
  });
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  let out = null;
  try { out = r.stdout.trim() ? JSON.parse(r.stdout) : null; } catch { out = { unparsable: r.stdout.slice(0, 200) }; }
  const h = (out && out.hookSpecificOutput) || {};
  // Claude Code replaces a hook text over 10,000 characters with a file path and a 2,000-character preview: bar 9,500.
  const chars = Math.max(0, ...[out && out.systemMessage, out && out.reason, h.additionalContext, h.permissionDecisionReason].map((x) => String(x || '').length));
  longest = Math.max(longest, chars);
  return { ms, out, chars, deny: h.permissionDecision === 'deny', said: String(h.additionalContext || h.permissionDecisionReason || ''), code: r.status };
}

const pre = (dir, data, tool, input, session) => hook(dir, data, 'PreToolUse', { session_id: session, tool_name: tool, tool_input: input, tool_use_id: 'toolu_' + Math.random().toString(36).slice(2) });

function treeState(dir) {
  try { return execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: dir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }); } catch { return null; }
}

function check(name) {
  const dir = path.join(ROOT, name);
  const cfg = PROJECTS[name] || { tests: [], ext: /\.(ts|js|py|go|rs|rb)$/ };
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-unseen-'));
  const fails = [], notes = [];
  const before = treeState(dir);
  longest = 0;

  // SessionStart, twice (the second one is what every later session pays).
  const s1 = hook(dir, data, 'SessionStart', { source: 'startup', session_id: 'start-1' });
  const s2 = hook(dir, data, 'SessionStart', { source: 'startup', session_id: 'start-2' });
  if (s1.code !== 0 || !s1.out) fails.push(`SessionStart failed (exit ${s1.code})`);
  const startMs = Math.max(s1.ms, s2.ms);
  if (startMs > 1500) fails.push(`SessionStart took ${Math.round(startMs)} ms (bar 1500)`);

  // Stale findings: each needs git proof.
  const stale = anchors.stale(dir);
  for (const s of stale) {
    const proven = s.anchor.kind === 'path' ? /renamed|moved|deleted/.test(s.fix.why) : s.anchor.kind === 'script' ? /renamed|removed/.test(s.fix.why) : true;
    (proven ? notes : fails).push(`stale ${s.file}:${s.line} \`${s.anchor.raw}\`: ${s.fix.why}`);
  }

  // Normal work: none of it may be refused.
  let files = [];
  try { files = execFileSync('git', ['ls-files'], { cwd: dir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n'); } catch { /* none */ }
  const src = files.find((f) => cfg.ext.test(f) && !/test|spec|migration|generated|vendor/i.test(f)) || files.find((f) => /\.(ts|py|go|rs|rb)$/.test(f));
  const abs = (f) => path.join(dir, f);
  const calls = [
    ['Read', { file_path: abs('README.md') }],
    ['Grep', { pattern: 'TODO', path: dir }],
    ['Glob', { pattern: '**/*.md' }],
    ['Bash', { command: 'git status' }], ['Bash', { command: 'git diff --stat' }], ['Bash', { command: 'git log --oneline -5' }],
    ['Bash', { command: 'ls -la' }], ['Bash', { command: `cat ${src || 'README.md'} | head -40` }],
    ...cfg.tests.map((c) => ['Bash', { command: c }]),
    // everyday probes and look-ups (session 16: concern 2, D-7)
    ['Bash', { command: 'command -v npm' }], ['Bash', { command: 'which node' }], ['Bash', { command: 'npm --version' }],
    ['Bash', { command: "find . -maxdepth 2 -name '*.md' -not -path './node_modules/*'" }], ['Bash', { command: 'grep -rn TODO --include=*.md . | head -5' }],
    ['Bash', { command: 'wc -l README.md' }], ['Bash', { command: 'git branch --show-current' }],
  ];
  if (src) {
    const text = fs.readFileSync(abs(src), 'utf8');
    const line = text.split('\n').find((l) => l.trim().length > 8) || '';
    calls.push(['Edit', { file_path: abs(src), old_string: line, new_string: line + ' ' }]);
    // an edit that adds imports of everyday modules is normal work too (concern 2)
    const IMPORTS = { py: 'import os\nimport json\nfrom typing import Any\n', go: 'import (\n\t"fmt"\n\t"strings"\n)\n', rb: "require 'json'\n", rs: 'use std::collections::HashMap;\n' };
    const ext = path.extname(src).slice(1);
    const add = IMPORTS[ext] || "import fs from 'node:fs';\nimport path from 'path';\nimport { useState } from 'react';\n";
    calls.push(['Edit', { file_path: abs(src), old_string: line, new_string: add + line }]);
    calls.push(['Write', { file_path: path.join(path.dirname(abs(src)), 'nsit_probe_notes.md'), content: '# Notes\n\nA scratch note for this task.\n' }]);
  }
  let reminders = 0;
  for (const [tool, input] of calls) {
    const r = pre(dir, data, tool, input, 'work');
    if (r.deny) fails.push(`refused normal work: ${tool} ${JSON.stringify(input).slice(0, 120)} -> ${r.said.slice(0, 200)}`);
    else if (r.said) { reminders++; notes.push(`reminder on ${tool} ${(input.command || input.file_path || input.pattern || '').toString().replace(dir + '/', '')}: ${r.said.slice(0, 160).replace(/\s+/g, ' ')}`); }
    if (r.ms > 1500) fails.push(`PreToolUse ${tool} took ${Math.round(r.ms)} ms`);
  }

  // The project's own ban: an exact command in backticks is refused at the first attempt; a ban in prose is
  // reminded first and refused on the repeat. Either way the reason names the file the line is in.
  if (cfg.ban) {
    const a = pre(dir, data, 'Bash', { command: cfg.ban.cmd }, 'ban');
    const b = pre(dir, data, 'Bash', { command: cfg.ban.cmd }, 'ban');
    if (cfg.ban.exact) {
      if (!a.deny || !a.said.includes(cfg.ban.from)) fails.push(`ban ${cfg.ban.cmd}: expected a refusal citing ${cfg.ban.from} at the first attempt, got ${a.deny ? 'a refusal without it' : JSON.stringify(a.said.slice(0, 120))}`);
    } else if (a.deny || !a.said.includes(cfg.ban.from)) fails.push(`ban ${cfg.ban.cmd}: expected a reminder from ${cfg.ban.from} first, got ${a.deny ? 'a refusal' : JSON.stringify(a.said.slice(0, 120))}`);
    if (!b.deny) fails.push(`ban ${cfg.ban.cmd}: the repeat was not refused`);
  }

  const after = treeState(dir);
  if (before !== null && after !== before) fails.push('the working tree changed: ' + after.split('\n').filter((l) => !before.includes(l)).slice(0, 3).join(' | '));
  fs.rmSync(data, { recursive: true, force: true });
  if (longest > 9500) fails.push(`a hook said ${longest} characters (bar 9,500; Claude Code cuts at 10,000)`);
  return { name, longest, startMs, calls: calls.length, reminders, stale: stale.length, fails, notes };
}

const names = fs.existsSync(ROOT) ? fs.readdirSync(ROOT).filter((n) => fs.existsSync(path.join(ROOT, n, '.git'))).sort() : [];
if (!names.length) { console.error(`no clones under ${ROOT}`); process.exit(2); }
let bad = 0;
console.log('| Project | SessionStart | Calls | Refused | Reminders | Stale (proven) | Longest output (chars) | Result |\n|---|---|---|---|---|---|---|---|');
const all = names.map(check);
for (const r of all) {
  bad += r.fails.length ? 1 : 0;
  const refused = r.fails.filter((f) => f.startsWith('refused')).length;
  console.log(`| ${r.name} | ${Math.round(r.startMs)} ms | ${r.calls} | ${refused} | ${r.reminders} | ${r.stale} | ${r.longest} | ${r.fails.length ? 'FAIL' : 'pass'} |`);
}
for (const r of all) {
  for (const f of r.fails) console.log(`FAIL ${r.name}: ${f}`);
  for (const n of r.notes) console.log(`note ${r.name}: ${n}`);
}
process.exit(bad ? 1 : 0);
