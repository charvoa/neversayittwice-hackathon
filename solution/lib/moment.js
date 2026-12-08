'use strict';
// Folder rules at the moment of use: what to show for an edit, what a subagent starts with, and what was already shown
// (per session + agent, at most 2 per moment, forgotten on compaction). State holds rule keys and paths only.
const path = require('node:path');
const fs = require('node:fs');
const scope = require('./scope');
const { findSecrets } = require('./secrets');
const store = require('./store');
const { clip } = require('./text');

const MAX = 2;
const KEEP_KEYS = 20;

function seenKey(input) {
  return `${input.session_id || 'nosession'}:${input.agent_id || 'main'}`;
}

function relOf(dir, file) {
  const abs = path.isAbsolute(file) ? file : path.join(dir, file);
  let r = path.relative(dir, abs);
  if (r.startsWith('..')) {
    try { r = path.relative(fs.realpathSync(dir), path.join(fs.realpathSync(path.dirname(abs)), path.basename(abs))); } catch { /* keep */ }
  }
  return r.split(path.sep).join('/');
}

// Pick at most MAX rules not yet shown under this key, and mark them shown.
function take(st, key, rules) {
  st.seen = st.seen && typeof st.seen === 'object' ? st.seen : {};
  const shown = new Set(st.seen[key] || []);
  const fresh = rules.filter((r) => !shown.has(r.key)).slice(0, MAX);
  if (!fresh.length) return [];
  delete st.seen[key]; // re-insert to keep the newest keys last
  st.seen[key] = [...shown, ...fresh.map((r) => r.key)].slice(-200);
  const keys = Object.keys(st.seen);
  for (const k of keys.slice(0, Math.max(0, keys.length - KEEP_KEYS))) delete st.seen[k];
  return fresh;
}

function forget(st, { session, all }) {
  if (!st.seen) return;
  if (all) { delete st.seen; return; }
  for (const k of Object.keys(st.seen)) if (k.startsWith(session + ':')) delete st.seen[k];
}

function list(rules) {
  return rules.map((r) => `- ${clip(r.brief, 240)}`).join('\n');
}

function forEdit(dir, st, input, file) {
  const rel = relOf(dir, file);
  if (!rel || rel.startsWith('..')) return null;
  const fresh = take(st, seenKey(input), scope.rulesForFile(dir, rel));
  if (!fresh.length) return null;
  return `never-say-it-twice: folder rules for ${rel} (from ${[...new Set(fresh.map((r) => r.file))].join(', ')}); follow them in this change:\n` + list(fresh);
}

// The parent's Agent call names the paths the subagent will work on; SubagentStart has no prompt (docs/spikes.md S5).
function noteAgent(st, prompt, dir) {
  // Paths only, and never one that looks like a credential (a URL with a password, a token in a folder name).
  const paths = scope.pathsIn(String(prompt || '')).filter((p) => !p.includes('@') && !findSecrets(p, { projectDir: dir }).length).slice(0, 10);
  const now = Date.now();
  st.agents = (Array.isArray(st.agents) ? st.agents : []).filter((a) => now - a.at < 10 * 60 * 1000).slice(-4);
  st.agents.push({ paths, at: now });
}

function forSubagent(dir, st, input) {
  const q = Array.isArray(st.agents) ? st.agents : [];
  const job = q.shift();
  st.agents = q;
  const globs = [...new Set(scope.ruleFiles(dir).flatMap((f) => store.fileEntries(dir, f).filter((e) => e.paths).flatMap((e) => e.paths)))];
  let text = 'never-say-it-twice: this project keeps its rules in CLAUDE.md (loaded) and in folder rules under .claude/rules/, ' +
    'which apply only to their folders and are shown to you when you edit a file there. Follow them. ' +
    'Do not record new rules yourself: if the task settles a lasting rule for the project, say so in your final report.';
  if (globs.length) text += ` Folder rules exist for: ${globs.slice(0, 8).join(', ')}.`;
  if (job && job.paths.length) {
    const rel = job.paths.map((p) => relOf(dir, p));
    const rules = [];
    for (const p of rel) for (const r of scope.rulesForFile(dir, p)) if (!rules.some((x) => x.key === r.key)) rules.push(r);
    const fresh = take(st, seenKey(input), rules);
    if (fresh.length) text += `\nFolder rules for the files your task names (${rel.join(', ')}):\n` + list(fresh);
  }
  return text;
}

// Rules for the files a user's message names (main agent), counted as shown like any other moment.
function forPrompt(dir, st, input, prompt) {
  const rules = [];
  for (const p of scope.pathsIn(String(prompt || '')).slice(0, 10)) {
    for (const r of scope.rulesForFile(dir, relOf(dir, p))) if (!rules.some((x) => x.key === r.key)) rules.push(r);
  }
  const fresh = take(st, seenKey(input), rules);
  if (!fresh.length) return null;
  return 'never-say-it-twice: folder rules for the files this message names; follow them there:\n' + list(fresh);
}

// A question about the project ("which validation library do we use?") and a folder rule that shares its words: show
// the rule with its folder (session 22, strict Sonnet Valibot-1 and J1b-2). A folder rule loads only when a file there
// is touched, so it never answered such a question; listing every one at session start put them in sessions working
// elsewhere (holdout h06, h2-02, h3-05, h3-06). Only questions, only matching rules, no m: id (shown is not used).
const QUESTION = /\?|^\s*(?:which|what|how|where|why|who|when|do we|does|is there|are there|quel(?:le)?s?|comment|pourquoi|o[uù]|est-ce)\b/i;
const GENERIC = new Set(['this', 'that', 'these', 'those', 'what', 'which', 'where', 'when', 'does', 'project', 'answer', 'sentence',
  'sentences', 'files', 'file', 'edit', 'edits', 'change', 'changes', 'code', 'here', 'there', 'with', 'from', 'about', 'again',
  'please', 'tell', 'should', 'would', 'could', 'have', 'they', 'them', 'your', 'ours', 'only', 'just', 'some', 'many', 'much',
  'used', 'uses', 'using', 'make', 'need', 'want', 'like', 'know', 'mean', 'today', 'also', 'into', 'than', 'then', 'there']);
const stems = (t) => new Set(String(t).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-zà-ÿ0-9€]+/)
  .filter((w) => w.length >= 4 && !GENERIC.has(w)).map((w) => w.slice(0, 5)));
function forQuestion(dir, st, input, prompt) {
  const text = String(prompt || '');
  if (!QUESTION.test(text) || scope.pathsIn(text).length) return null;
  const asked = stems(text);
  if (!asked.size) return null;
  const lines = require('./lines');
  const rules = [];
  for (const f of scope.ruleFiles(dir)) {
    for (const e of require('./store').fileEntries(dir, f)) {
      if (!e.id || !Array.isArray(e.paths) || !e.paths.length) continue;
      const p = lines.parse(e.text);
      const rule = String((p && p.rule) || lines.visible(e.text)).replace(/[.\s]+$/, '');
      if (![...stems(rule)].some((w) => asked.has(w))) continue;
      rules.push({ key: 'q:' + scope.ruleKey(e), row: `- ${e.paths.join(', ')}: ${rule.length > 160 ? rule.slice(0, 157) + '…' : rule}` });
    }
  }
  const fresh = take(st, 'q:' + String((input && input.session_id) || ''), rules);
  if (!fresh.length) return null;
  return 'never-say-it-twice: kept folder rules that may answer this question. Each applies only to files in its folder, never ' +
    'elsewhere; its file in .claude/rules/memory/ gives the reason:\n' + fresh.map((r) => r.row).join('\n');
}

// A kept "Run `X` before `Y`" lesson, shown when the prompt asks for Y's job (run the tests, build, lint) and before
// any command runs: at the command itself a refusal would be a failed run too (Haiku re-run, holdout3 H3-07 #1). Once
// per session per line; only lines that name both commands in backticks.
const JOB_WORDS = {
  test: /\b(?:tests?|test suite|testing|specs?)\b/i,
  build: /\b(?:build|compil(?:e|er|ation))\b/i,
  lint: /\blint(?:er|ing)?\b/i,
  typecheck: /\btype-?check(?:ing|er)?\b/i,
};
function forJob(dir, st, input, prompt) {
  const text = String(prompt || '');
  const jobs = Object.keys(JOB_WORDS).filter((j) => JOB_WORDS[j].test(text));
  if (!jobs.length) return null;
  const F = require('./failures');
  const lines = require('./lines');
  const rules = [];
  for (const e of store.entries(dir)) {
    const p = lines.parse(e.text);
    const rule = String((p && p.rule) || lines.visible(e.text)).replace(/\s+/g, ' ').trim();
    const m = /\b[Rr]un\s+`([^`]+)`\s+(?:first\s+)?before\s+(?:running\s+)?`([^`]+)`/.exec(rule);
    // Or the plugin's own lesson on how to run it (role "Claude, after a failed command"): "Run the tests as `…`" (27x3 Py,
    // Haiku added `-t .` to the kept form). A person's own "run tests with `…`" line is not repeated.
    const as = !m && p && /\bafter a failed command\b/i.test(p.role || '') ? /`([^`]+)`/.exec(rule) : null;
    const cmd = m ? m[2] : as ? as[1] : null;
    if (!cmd) continue;
    let job = null;
    try { job = F.purpose(cmd); } catch { job = null; }
    if (!job || !jobs.includes(job) || findSecrets(rule, { projectDir: dir }).length) continue;
    rules.push({ key: 'job:' + (e.id || rule.slice(0, 80)), row: `- ${clip(rule, 240)}${as ? ' (run it exactly so, no extra options)' : ''}` });
  }
  const fresh = take(st, 'job:' + String((input && input.session_id) || ''), rules);
  if (!fresh.length) return null;
  return 'never-say-it-twice: a kept lesson for what this message asks; follow it on the first run, not after a failure; ' +
    'it blocks nothing:\n' + fresh.map((r) => r.row).join('\n');
}

module.exports = { forJob, forPrompt, forQuestion, forEdit, noteAgent, forSubagent, forget, seenKey, relOf, take, MAX };
