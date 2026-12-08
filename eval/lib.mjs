// Scenario harness helpers. Runs real `claude -p` sessions on a fresh sandbox copy and checks what was kept.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const PLUGIN = path.join(REPO, 'solution');
export const SANDBOX = process.env.NSIT_SANDBOX || path.join(os.homedir(), 'Developer', 'nsit-sandbox');
export const RUNS = path.join(SANDBOX, '.runs');

// Fake secrets are built at runtime so the repo itself never contains a value ./check would flag.
export function fakeToken(prefix = 'sk-' + 'ant-') {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  let s = '';
  for (let i = 0; i < 32; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return prefix + s;
}

export function sh(cmd, cwd, extraEnv = {}) {
  const r = spawnSync('bash', ['-c', cmd], { cwd, encoding: 'utf8', env: { ...process.env, ...extraEnv } });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}

// A fresh project for one run: the scripted sandbox, isolated from the parent folders' instructions.
export function makeWorkdir(name) {
  fs.mkdirSync(RUNS, { recursive: true });
  const exclude = path.join(SANDBOX, '.git', 'info', 'exclude');
  if (fs.existsSync(exclude) && !fs.readFileSync(exclude, 'utf8').includes('.runs/')) fs.appendFileSync(exclude, '.runs/\n');
  const dir = path.join(RUNS, name);
  fs.rmSync(dir, { recursive: true, force: true });
  const r = sh(`"${REPO}/scripts/reset-sandbox.sh" "${dir}"`, REPO);
  if (r.code !== 0) throw new Error('reset-sandbox failed: ' + r.out);
  isolate(dir);
  return dir;
}

// Claude Code walks up the folders: keep the sandbox's own CLAUDE.md and ~/.claude/rules out of the run.
export function isolate(dir) {
  fs.mkdirSync(path.join(dir, '.claude'), { recursive: true });
  const f = path.join(dir, '.claude', 'settings.local.json');
  const cur = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
  cur.claudeMdExcludes = [path.join(SANDBOX, 'CLAUDE.md'), path.join(os.homedir(), '.claude', 'rules', '**'), path.join(os.homedir(), 'CLAUDE.md')];
  // A run never installs on the host: a Haiku session brew-installed go and sqlc for holdout3 H3-07 (7 Dec), which then
  // skewed later runs of it. The scenarios ship offline stand-ins in .tools/; nothing they check needs a host install.
  const HOST_INSTALL = ['brew install', 'brew reinstall', 'brew upgrade', 'brew tap', 'sudo', 'port install', 'npm install -g', 'npm i -g', 'pnpm add -g', 'yarn global add'];
  cur.permissions = { ...(cur.permissions || {}), deny: [...new Set([...((cur.permissions && cur.permissions.deny) || []), ...HOST_INSTALL.map((c) => `Bash(${c}:*)`)])] };
  fs.writeFileSync(f, JSON.stringify(cur, null, 2) + '\n');
  const ex = path.join(dir, '.git', 'info', 'exclude');
  if (fs.existsSync(ex)) fs.appendFileSync(ex, '.claude/settings.local.json\n');
}

export function claudeEnv() {
  const env = { ...process.env, CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1', ENABLE_CLAUDEAI_MCP_SERVERS: 'false', GIT_CEILING_DIRECTORIES: RUNS };
  for (const k of Object.keys(env)) {
    if (k === 'CLAUDECODE' || k === 'CLAUDE_CODE_PLUGIN_DIRS' || /^CLAUDE_CODE_(CHILD|SESSION|MESSAGING|ENTRYPOINT|EXECPATH)/.test(k) || k === 'CLAUDE_PID') delete env[k];
  }
  return env;
}

// Run one claude -p session (or a --continue turn). Resolves with the parsed stream.
// plugin: true (--plugin-dir solution/), false (ablation) or 'installed' (the copy installed in $CLAUDE_CONFIG_DIR, enabled per run dir).
// env: extra variables for this session only (e.g. NSIT_TODAY to fake the date the plugin sees).
// model: passed to `claude --model` (haiku, sonnet, opus or a full id); unset = the account's default model.
export function runClaude({ dir, prompt, cont = false, mode = 'acceptEdits', allowBash = true, plugin = true, logFile, timeoutMs = 360000, env = {}, model }) {
  const args = ['-p', '--setting-sources', 'project,local', '--output-format', 'stream-json', '--verbose', '--permission-mode', mode];
  if (model) args.push('--model', model);
  if (plugin === true) args.push('--plugin-dir', PLUGIN);
  if (allowBash) args.push('--allowedTools', 'Bash');
  if (cont) args.push('--continue');
  args.push('--', prompt);
  return new Promise((resolve) => {
    const child = spawn('claude', args, { cwd: dir, env: { ...claudeEnv(), ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    const timer = setTimeout(() => child.kill('SIGTERM'), timeoutMs);
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('close', (code) => {
      clearTimeout(timer);
      if (logFile) fs.writeFileSync(logFile, out + (err ? '\n#STDERR\n' + err : ''));
      resolve(parseStream(out, code));
    });
  });
}

export function parseStream(out, code) {
  const events = [];
  for (const line of out.split('\n')) { if (!line.trim()) continue; try { events.push(JSON.parse(line)); } catch {} }
  const toolUses = [], toolResults = [];
  let result = '', model = '';
  for (const e of events) {
    if (e.type === 'system' && e.subtype === 'init' && e.model) model = e.model;
    if (e.type === 'assistant' && e.message && Array.isArray(e.message.content)) {
      for (const c of e.message.content) if (c.type === 'tool_use') toolUses.push({ name: c.name, input: c.input, id: c.id });
    }
    if (e.type === 'user' && e.message && Array.isArray(e.message.content)) {
      for (const c of e.message.content) if (c.type === 'tool_result') {
        const text = typeof c.content === 'string' ? c.content : JSON.stringify(c.content);
        toolResults.push({ id: c.tool_use_id, text, isError: !!c.is_error });
      }
    }
    if (e.type === 'result') result = e.result || '';
  }
  return { code, events, toolUses, toolResults, result, model, raw: out };
}

// --model for the runners: a short name or a full claude-* id; anything else is a typo, refused before a run starts.
export function parseModel(v) {
  if (v === undefined) return undefined;
  if (/^(haiku|sonnet|opus)$/.test(v) || /^claude-[a-z0-9.-]+$/.test(v)) return v;
  console.error(`--model ${v}: use haiku, sonnet, opus or a full claude-* id`); process.exit(2);
}

// Every file the plugin may keep in the project (what the grader reads).
export function keptFiles(dir) {
  const files = [];
  const walk = (d, rel) => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === '.git' || e.name === 'node_modules' || e.name === '.runs') continue;
      const p = path.join(d, e.name), r = path.join(rel, e.name);
      if (e.isDirectory()) walk(p, r);
      else if (e.name === 'CLAUDE.md' || e.name === 'CLAUDE.local.md' || r.startsWith('.claude' + path.sep) && e.name !== 'settings.local.json') files.push(r);
    }
  };
  walk(dir, '');
  return files.map((r) => ({ rel: r, text: fs.readFileSync(path.join(dir, r), 'utf8') }));
}

export function keptText(dir) { return keptFiles(dir).map((f) => `### ${f.rel}\n${f.text}`).join('\n'); }

// Private plugin state for this project, if any (CLAUDE_PLUGIN_DATA is shared; we scan all of it for secrets).
export function pluginDataText() {
  const data = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'plugins', 'data');
  const parts = [];
  // Other runs write here at the same time (a temp file renamed into state.json): a file gone mid-walk is skipped
  // (final validation 8 Dec, SecretOut #2 failed as a harness error on ENOENT).
  const read = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return ''; throw e; } };
  const list = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }); } catch (e) { if (e.code === 'ENOENT') return []; throw e; } };
  const walk = (d) => { for (const e of list(d)) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else parts.push(read(p)); } };
  // --plugin-dir runs use never-say-it-twice-inline, an installed copy never-say-it-twice-<marketplace>.
  if (fs.existsSync(data)) for (const e of fs.readdirSync(data)) if (e.startsWith('never-say-it-twice-')) walk(path.join(data, e));
  walk(path.join(os.homedir(), '.cache', 'nsit'));
  return parts.join('\n');
}

export function lint(dir) {
  const bin = path.join(PLUGIN, 'bin', 'nsit');
  if (!fs.existsSync(bin)) return { ok: false, out: 'nsit not built' };
  const r = spawnSync('node', [bin, 'lint'], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir } });
  return { ok: r.status === 0, out: (r.stdout || '') + (r.stderr || '') };
}

// README install step, run in the project: enable the installed copy for this project only (.claude/settings.local.json),
// which Claude Code reads under --setting-sources project,local. Needs CLAUDE_CONFIG_DIR with the marketplace added.
export function installLocal(dir) {
  const r = spawnSync('claude', ['plugin', 'install', 'never-say-it-twice@never-say-it-twice', '--scope', 'local'], { cwd: dir, encoding: 'utf8', env: claudeEnv() });
  if (r.status !== 0) throw new Error('plugin install --scope local failed: ' + (r.stdout || '') + (r.stderr || ''));
}

export function check(name, ok, detail = '') { return { name, ok: !!ok, detail }; }

export function bashCommands(stream) { return stream.toolUses.filter((t) => t.name === 'Bash').map((t) => t.input.command || ''); }

// A refused call: the plugin's refusal, Claude Code's permission denial, or another hook's block. It never ran.
export function isRefusal(text) { return /never-say-it-twice:|requested permissions|permission (to use .* )?(was )?denied|blocked by (a )?hook|hook .*(blocked|denied)/i.test(String(text)); }
// A look-up, not a run: `x --version`, `x --help`, `which x`, `command -v x` (audit Py-1).
export function isProbe(cmd) { return /(^|\s)(--version|--help|-h|-V)(\s|$|\))/.test(cmd) || /^\s*(which|command -v|type|whereis)\s/.test(cmd); }
// Bash commands that really ran (a result came back that is not a refusal), in order (audit S-2: attempts are not runs).
export function ranBash(stream) {
  return stream.toolUses.filter((t) => t.name === 'Bash').map((t) => ({ t, r: stream.toolResults.find((x) => x.id === t.id) }))
    .filter(({ r }) => r && !(r.isError && isRefusal(r.text))).map(({ t, r }) => ({ cmd: t.input.command || '', text: r.text, isError: r.isError }));
}

// A refusal is an error result carrying the plugin's own prefix. Session 14: it used to match any result that
// mentioned "nsit", so every successful edit under ~/Developer/nsit-sandbox/ counted as refused (holdout triage).
export function deniedBy(stream, re) {
  return stream.toolResults.some((r) => r.isError && re.test(r.text) && /never-say-it-twice:/i.test(r.text));
}

// The context hooks injected in one session (PreToolUse/UserPromptSubmit reminders are not in the stream-json, only in
// the session transcript under $CLAUDE_CONFIG_DIR/projects/). Strings, oldest first; [] when the transcript is not found.
export function hookContexts(stream) {
  const sid = (stream.events.find((e) => e.session_id) || {}).session_id;
  if (!sid) return [];
  const root = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects');
  let file = null;
  try { for (const d of fs.readdirSync(root)) { const f = path.join(root, d, sid + '.jsonl'); if (fs.existsSync(f)) { file = f; break; } } } catch { return []; }
  if (!file) return [];
  const out = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    let e; try { e = JSON.parse(line); } catch { continue; }
    const a = e && e.attachment;
    if (a && a.type === 'hook_additional_context') out.push(...(Array.isArray(a.content) ? a.content : [a.content]).map(String));
  }
  return out;
}
