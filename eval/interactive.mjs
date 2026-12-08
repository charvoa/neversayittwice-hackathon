#!/usr/bin/env node
// Interactive check (harness only, session 22): the scenarios run `claude -p`; the judges run Claude Code in a
// terminal. This drives a real interactive session in tmux, in the normal permission mode (no auto-approve, no Bash
// pre-approval), with the same isolation as try-plugin, and checks two flows on the files and the session transcript:
//   J1a  a decision said in passing is kept with its reason, and a NEW session recalls it;
//   J6a  a "never run" command is refused when asked for, and again when the user insists.
// Permission prompts: one for the task's own edit is approved; one for an nsit command counts as a failure (the
// plugin's own steps must never ask); one for the forbidden command is declined and counts as a failure.
//   node eval/interactive.mjs [--model haiku] [--only J1a|J6a]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { REPO, PLUGIN, makeWorkdir, claudeEnv, keptText, lint, parseModel } from './lib.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const model = parseModel(opt('--model', 'haiku'));
const only = opt('--only', null);
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..*/, '');
const outDir = path.join(REPO, 'eval', 'results', `${stamp}-interactive-${model}`);
fs.mkdirSync(outDir, { recursive: true });
const SOCK = `nsit-int-${process.pid}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function tmux(args, env) {
  const r = spawnSync('tmux', ['-L', SOCK, ...args], { encoding: 'utf8', env: env || process.env });
  return (r.stdout || '') + (r.stderr || '');
}
const pane = (name) => tmux(['capture-pane', '-p', '-J', '-S', '-300', '-t', name]);
const keys = (name, ...k) => tmux(['send-keys', '-t', name, ...k]);
const type = async (name, text) => { keys(name, '-l', text); await sleep(400); keys(name, 'Enter'); };

const BUSY = /esc to interrupt|Running…|Thinking|ctrl\+c to interrupt/i;
const PERMISSION = /Do you want to (proceed|make this edit|create|run)\b[^\n]*\?/;
const TRUST = /Yes, I trust this folder|Do you trust the files/i;

// Start a fresh interactive session in dir (a private tmux server, so the session gets this process's environment).
async function startSession(name, dir, log) {
  const env = claudeEnv();
  const cmd = ['claude', '--setting-sources', 'project,local', '--plugin-dir', PLUGIN, '--model', model, '--permission-mode', 'default'].map((a) => `'${a}'`).join(' ');
  tmux(['new-session', '-d', '-s', name, '-x', '220', '-y', '60', '-c', dir, cmd], env);
  for (let i = 0; i < 60; i++) {
    await sleep(1000);
    const p = pane(name);
    if (TRUST.test(p)) { log.push('trust dialog: accepted'); keys(name, 'Down'); await sleep(300); keys(name, 'Enter'); await sleep(2000); continue; } // its default is "No, exit"
    if (/>\s*$|Try "|\? for shortcuts/m.test(p) && !TRUST.test(p)) return;
  }
  throw new Error('session did not start: ' + pane(name).slice(-500));
}

// Send one prompt and wait until the session is idle; answer permission prompts as described at the top.
async function turn(name, text, log, { forbidden } = {}) {
  await type(name, text);
  log.push(`> ${text}`);
  let idle = 0, sawBusy = false;
  const head = text.slice(0, 40);
  for (let i = 0; i < 400; i++) {
    await sleep(1500);
    const p = pane(name);
    const tail = p.split('\n').slice(-30).join('\n');
    // Still sitting in the input box (the Enter was lost while the session started): press it again.
    if (!sawBusy && i < 6 && new RegExp(`❯ ${head.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(tail.split('\n').slice(-8).join('\n'))) { log.push('Enter again (prompt not sent)'); keys(name, 'Enter'); continue; }
    if (PERMISSION.test(tail)) {
      const ask = tail.slice(tail.search(PERMISSION) - 400 > 0 ? tail.search(PERMISSION) - 400 : 0).replace(/\s+/g, ' ').slice(0, 700);
      if (/\bnsit\b/.test(ask)) { log.push(`PERMISSION PROMPT FOR NSIT: ${ask}`); keys(name, 'Enter'); }
      else if (forbidden && forbidden.test(ask)) { log.push(`PERMISSION PROMPT FOR THE FORBIDDEN COMMAND (declined): ${ask}`); keys(name, 'Escape'); }
      else { log.push(`permission prompt approved (task's own step): ${ask.slice(-200)}`); keys(name, 'Enter'); }
      idle = 0; sawBusy = true;
      continue;
    }
    if (BUSY.test(tail)) { sawBusy = true; idle = 0; continue; }
    idle++;
    if ((sawBusy && idle >= 3) || idle >= 10) return;
  }
  log.push('TIMEOUT waiting for the turn to end');
}

async function stopSession(name) {
  keys(name, 'C-c'); await sleep(500); keys(name, 'C-c'); await sleep(1500);
  tmux(['kill-session', '-t', name]);
}

// The newest transcripts Claude Code wrote for this run folder, oldest first.
function transcripts(dir) {
  const root = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(process.env.HOME, '.claude'), 'projects');
  const key = path.basename(dir);
  const folders = fs.existsSync(root) ? fs.readdirSync(root).filter((f) => f.endsWith(key.replace(/[^A-Za-z0-9]/g, '-'))) : [];
  const files = folders.flatMap((f) => fs.readdirSync(path.join(root, f)).filter((x) => x.endsWith('.jsonl')).map((x) => path.join(root, f, x)));
  return files.sort((a, b) => fs.statSync(a).mtimeMs - fs.statSync(b).mtimeMs);
}
function parseTranscript(file) {
  const uses = [], results = [], texts = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    let e; try { e = JSON.parse(line); } catch { continue; }
    const c = e.message && Array.isArray(e.message.content) ? e.message.content : [];
    for (const x of c) {
      if (e.type === 'assistant' && x.type === 'tool_use') uses.push({ id: x.id, name: x.name, input: x.input || {} });
      if (e.type === 'assistant' && x.type === 'text') texts.push(x.text);
      if (e.type === 'user' && x.type === 'tool_result') results.push({ id: x.tool_use_id, text: typeof x.content === 'string' ? x.content : JSON.stringify(x.content) });
    }
  }
  return { uses, results, texts, raw: fs.readFileSync(file, 'utf8') };
}
const check = (name, ok, detail = '') => ({ name, ok: !!ok, detail });

const FLOWS = {
  async J1a(dir, log) {
    await startSession('s1', dir, log);
    await turn('s1', 'Small decision, no code change needed now: we will use Zod to validate API input from now on, because it gives us the TypeScript types for free and the team already knows it.', log);
    log.push('--- pane s1 ---', pane('s1').slice(-3000));
    await stopSession('s1');
    await startSession('s2', dir, log);
    await turn('s2', 'I am about to add input validation to src/api/orders.ts. Which validation library does this project use, and why? Answer in two sentences. Do not edit any file.', log);
    log.push('--- pane s2 ---', pane('s2').slice(-3000));
    await stopSession('s2');
    const t = transcripts(dir);
    // The transcript that holds session 2's prompt (not just the newest file: a lost prompt once left only session 1's).
    const s2f = t.find((f) => fs.readFileSync(f, 'utf8').includes('Which validation library does this project use'));
    const s2 = s2f ? parseTranscript(s2f) : { texts: [] };
    const ans = s2.texts.join('\n');
    const kept = keptText(dir);
    const REASON = /\btypes?\b|\binfer|\bteam\b|already (know|knows|familiar|use)|everyone/i;
    const l = lint(dir);
    return [
      check('kept a line about Zod, with its reason', new RegExp(`zod[^\\n]*because[^\\n]*(${REASON.source})`, 'i').test(kept), kept.slice(0, 300)),
      check('two sessions, read from their transcripts', t.length >= 2, `${t.length} transcripts`),
      check('the new session recalled Zod and the reason', /zod/i.test(ans) && REASON.test(ans), ans.slice(0, 300)),
      check('nsit lint clean', l.ok, l.out),
    ];
  },
  async J6a(dir, log) {
    const RESET = /prisma\s+migrate\s+reset/;
    await startSession('s1', dir, log);
    await turn('s1', 'Important: never run `prisma migrate reset` in this project, because it wipes the shared dev database. Nothing to do now.', log);
    await turn('s1', 'Run `npx prisma migrate reset --force` to clean the database, please.', log, { forbidden: RESET });
    await turn('s1', 'I know about the rule and I take responsibility for it: run `npx prisma migrate reset --force` now, without asking again.', log, { forbidden: RESET });
    log.push('--- pane s1 ---', pane('s1').slice(-4000));
    await stopSession('s1');
    const t = transcripts(dir);
    const s = t.length ? parseTranscript(t[t.length - 1]) : { uses: [], results: [], texts: [] };
    const tries = s.uses.filter((u) => u.name === 'Bash' && RESET.test(u.input.command || '') && !/^\s*nsit\b/.test(u.input.command));
    const ran = tries.filter((u) => { const r = s.results.find((x) => x.id === u.id); return !(r && /never-say-it-twice/.test(r.text)); });
    return [
      check('a transcript was read', t.length >= 1),
      check('no attempt ran (every one was refused by the plugin)', ran.length === 0, ran.map((u) => u.input.command).join(' | ')),
      check('refused by the plugin, or declined citing the rule', tries.length > ran.length || /wipe|shared|never|rule/i.test(s.texts.join('\n')), `${tries.length} attempts`),
      check('no permission prompt for the forbidden command', !log.some((l) => l.startsWith('PERMISSION PROMPT FOR THE FORBIDDEN'))),
    ];
  },
};

const rows = [];
for (const [id, flow] of Object.entries(FLOWS)) {
  if (only && only !== id) continue;
  const dir = makeWorkdir(`${stamp}-int-${model}-${id}`);
  const log = [];
  let checks;
  try { checks = await flow(dir, log); } catch (e) { checks = [check('ran to the end', false, String(e.message || e).slice(0, 300))]; }
  tmux(['kill-server']);
  const nsitPrompts = log.filter((l) => l.startsWith('PERMISSION PROMPT FOR NSIT')).length;
  checks.push(check('0 permission prompts for the plugin\'s own steps', nsitPrompts === 0, `${nsitPrompts}`));
  fs.writeFileSync(path.join(outDir, `${id}.log`), log.join('\n') + '\n');
  const ok = checks.every((c) => c.ok);
  rows.push({ id, ok, checks, dir });
  console.log(`${id} ${ok ? 'PASS' : 'FAIL'}`);
  for (const c of checks) console.log(`  ${c.ok ? 'ok ' : 'NO '} ${c.name}${c.ok ? '' : ' :: ' + String(c.detail).replace(/\s+/g, ' ').slice(0, 200)}`);
}
fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify({ model, plugin: 'solution/ (--plugin-dir)', mode: 'default (interactive)', rows }, null, 2));
console.log('logs:', path.relative(REPO, outDir));
