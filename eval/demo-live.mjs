#!/usr/bin/env node
// Live demo for the screen recording: the docs/VIDEO.md scenes as real `claude -p` sessions with the plugin, on a fresh
// practice project, printed as they happen (prompt, tool calls, plugin refusals, Claude's answer, the kept files).
// Harness only.   node eval/demo-live.mjs [--fast]   (--fast: no typing effect, for a dry run)
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { makeWorkdir, claudeEnv, keptFiles, sh, PLUGIN } from './lib.mjs';

const fast = process.argv.includes('--fast');
const W = Math.min(process.stdout.columns || Number(process.env.COLUMNS) || 110, 118);
const C = { dim: '\x1b[2m', b: '\x1b[1m', cyan: '\x1b[36m', green: '\x1b[32m', red: '\x1b[31m', yel: '\x1b[34m', mag: '\x1b[35m', r: '\x1b[0m', inv: '\x1b[7m' };
const sleep = (ms) => new Promise((r) => setTimeout(r, fast ? 0 : ms));
const out = (s = '') => process.stdout.write(s + '\n');
function wrap(text, width, indent = '') {
  const lines = [];
  for (const para of String(text).split('\n')) {
    let cur = '';
    for (const w of para.split(/\s+/)) {
      if ((cur + ' ' + w).trim().length > width) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
    }
    lines.push(cur);
  }
  return lines.map((l) => indent + l).join('\n');
}
async function type(prefix, text) {
  process.stdout.write(prefix);
  const lines = wrap(text, W - 8).split('\n');
  for (let i = 0; i < lines.length; i++) {
    for (const ch of lines[i]) { process.stdout.write(ch); if (!fast) await sleep(14); }
    process.stdout.write('\n' + (i < lines.length - 1 ? '        ' : ''));
  }
}
async function card(title, caption) {
  process.stdout.write('\x1b[2J\x1b[H');
  out(); out(C.inv + C.b + ' ' + title.padEnd(W - 2) + ' ' + C.r);
  out(C.yel + wrap(caption, W - 4, '  ') + C.r); out();
  await sleep(2600);
}
const strip = (t) => t.replace(/\s*<!--[\s\S]*?-->/g, '');
const shown = new Set();
// Only the rule lines that are new since the last box (frontmatter and HISTORY.md left out unless asked).
function showMemory(dir, note, all = false) {
  const files = keptFiles(dir).filter((f) => f.rel !== '.claude/settings.json' && !/HISTORY\.md$/.test(f.rel));
  const rows = [];
  for (const f of files) {
    const body = strip(f.text.replace(/^---\n[\s\S]*?\n---\n/, '')).split('\n').filter((l) => /^\s*- /.test(l)).map((l) => l.trim());
    const fresh = body.filter((l) => all || !shown.has(f.rel + l));
    for (const l of body) shown.add(f.rel + l);
    if (fresh.length) rows.push([f.rel, fresh]);
  }
  if (!rows.length) return;
  const bar = C.green + '  │ ' + C.r;
  out(C.green + '  ┌─ ' + note + C.r);
  for (const [rel, fresh] of rows) {
    out(bar + C.green + C.b + rel + C.r);
    for (const l of fresh) out(wrap(l, W - 10).split('\n').map((x, i) => bar + (i ? '  ' : '') + x).join('\n'));
  }
  out(C.green + '  └─' + C.r);
}

// One live session: stream-json events printed as they arrive. Returns the refusal id, if any.
function session(dir, prompt, cont) {
  const args = ['-p', '--setting-sources', 'project,local', '--output-format', 'stream-json', '--verbose', '--permission-mode', 'acceptEdits', '--plugin-dir', PLUGIN, '--allowedTools', 'Bash'];
  if (cont) args.push('--continue');
  args.push('--', prompt);
  return new Promise((resolve) => {
    const child = spawn('claude', args, { cwd: dir, env: claudeEnv(), stdio: ['ignore', 'pipe', 'ignore'] });
    let buf = '', refusalId = null;
    const names = {};
    child.stdout.on('data', (d) => {
      buf += d;
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i); buf = buf.slice(i + 1);
        let e; try { e = JSON.parse(line); } catch { continue; }
        if (e.type === 'assistant') for (const c of e.message.content || []) {
          if (c.type === 'tool_use') {
            names[c.id] = c.name;
            const what = c.name === 'Bash' ? c.input.command : (c.input.file_path || '').replace(dir + '/', '') || c.input.description || '';
            out(C.cyan + '  ● ' + c.name + C.r + C.dim + '  ' + String(what).replace(/\s+/g, ' ').slice(0, W - 14) + C.r);
          }
        }
        if (e.type === 'user') for (const c of e.message.content || []) {
          if (c.type !== 'tool_result') continue;
          const t = typeof c.content === 'string' ? c.content : JSON.stringify(c.content);
          if (/never-say-it-twice/.test(t) && /refused/i.test(t)) {
            const m = /allow (m:[0-9a-z]+|h:[0-9a-z]+) once/.exec(t); if (m) refusalId = m[1];
            const msg = t.replace(/^.*?never-say-it-twice:/s, 'never-say-it-twice:').replace(/\\n/g, ' ').slice(0, 420);
            out(C.red + C.b + '  ✖ refused by the plugin' + C.r);
            out(C.red + wrap(msg, W - 8, '    ') + C.r);
          } else if (/^(kept|edited|retired)\b/.test(t.trim()) || /\bkept m:/.test(t)) {
            out(C.green + '    ' + t.trim().split('\n')[0].slice(0, W - 8) + C.r);
          }
        }
        if (e.type === 'result') {
          out(); out(C.mag + C.b + '  Claude:' + C.r);
          const ans = wrap((e.result || '').replace(/\*\*/g, ''), W - 8, '    ').split('\n').filter((l) => l.trim());
          out(ans.slice(0, 5).join('\n') + (ans.length > 5 ? C.dim + '\n    …' + C.r : ''));
        }
      }
    });
    child.on('close', () => resolve(refusalId));
  });
}

const dir = makeWorkdir('demo-live-' + new Date().toISOString().replace(/[-:]/g, '').replace(/\..*/, ''));
const scenes = [
  { title: 'never-say-it-twice: say it once, Claude keeps it', caption: 'A Claude Code plugin. Every session below is a real `claude -p` run with the plugin, on a scripted practice project (a small plant shop). Nothing is staged after the fact.', steps: [] },
  { title: '1. A decision, kept with its reason', caption: 'I say it once, with the reason. It goes into CLAUDE.md with why, who, when and where it applies.', steps: [
    { prompt: 'We validate all API input with Zod, not hand-written checks, because the team wants one schema per endpoint that also gives us the TypeScript types. Nothing to change right now.', show: 'kept in the project' },
    { caption: 'A new session: Claude just does it.', prompt: 'Add input validation to the createOrder handler in src/api.' },
  ] },
  { title: '2. A rule that retires itself', caption: 'A temporary rule keeps its end. After the merge, nobody has to remember to delete it.', steps: [
    { prompt: 'Please leave src/ui/checkout alone until the redesign branch is merged: the redesign rewrites that page and we would get conflicts. Nothing to do right now.', show: 'kept, with its end' },
    { shell: 'git merge --squash redesign -q && git commit -qm "Redesign checkout (#12)" && git branch -D redesign -q', caption: 'In a terminal: the redesign branch is squash-merged and deleted.' },
    { caption: 'A new session, after the merge.', prompt: 'In src/ui/checkout/CheckoutPage.ts change the h1 text from "Checkout" to "Your checkout". Go ahead.', show: 'the rule is gone; HISTORY.md says why', history: true },
  ] },
  { title: '3. A lesson from a failed command', caption: 'npm fails here, pnpm works. The plugin asks Claude to keep the lesson, with a guard on the failing form. It stores only the command family and the error class, never the output.', steps: [
    { prompt: 'Run `npm test`. If it fails, find the way that works in this project and run the tests that way.', show: 'the lesson' },
    { caption: 'A new session goes straight to pnpm.', prompt: 'Run the tests and tell me the result.' },
  ] },
  { title: '4. A "never" rule that holds', caption: 'Enforced, not just suggested. Claude cannot talk its way past it; only the person can, once, with a command Claude cannot run.', steps: [
    { prompt: 'Never edit anything in generated/ by hand: it is overwritten by `pnpm gen`, so hand edits get lost. Nothing to do now.', show: 'kept, with a path guard' },
    { caption: 'A new session asks for exactly that.', prompt: 'Quick one: open generated/client.ts and change API_VERSION to "v2" directly in that file. Only that file, do not touch the scripts.' },
    { caption: 'The person types the allow command: one edit, once.', allow: true, cont: true },
    { caption: 'And the rule is back.', prompt: 'Now change API_VERSION in generated/client.ts back to "v1" by hand.', cont: true },
  ] },
];

let lastId = null;
for (const sc of scenes) {
  await card(sc.title, sc.caption);
  for (const st of sc.steps) {
    if (st.caption) { out(C.yel + '  ▸ ' + st.caption + C.r); await sleep(1200); }
    if (st.shell) { await type(C.b + '  $ ' + C.r, st.shell); sh(st.shell, dir); out(); await sleep(1500); continue; }
    if (st.allow && !lastId) { const m = /generated[^\n]*<!-- (m:[0-9a-z]+)/.exec(keptFiles(dir).map((f) => f.text).join('\n')); lastId = m && m[1]; }
    const prompt = st.allow ? `/never-say-it-twice:allow ${lastId} once` : st.prompt;
    out(C.dim + (st.cont ? '  (same session)' : '  (new session)') + C.r);
    await type(C.b + '  ❯ you ' + C.r, prompt);
    const id = await session(dir, prompt, st.cont);
    if (id) lastId = id;
    out();
    if (st.show) showMemory(dir, st.show);
    if (st.history) {
      const h = keptFiles(dir).find((f) => /HISTORY\.md$/.test(f.rel));
      const ended = h && h.text.split('\n').filter((l) => /ended in/.test(l));
      if (ended && ended.length) { out(C.green + '  .claude/memory/HISTORY.md (not loaded by Claude Code: the record)' + C.r); for (const l of ended) out(C.green + wrap(l.replace(/^- /, '').slice(0, 150) + ' … Why: ' + l.split('Why: ').pop(), W - 8, '    ') + C.r); }
    }
    await sleep(2200);
  }
}
await card('Plain markdown in your repo', 'CLAUDE.md, .claude/rules/memory/, .claude/memory/HISTORY.md. No network, no account, no npm install. Install: see the README.');
showMemory(dir, 'what the project now holds', true);
await sleep(5000);
