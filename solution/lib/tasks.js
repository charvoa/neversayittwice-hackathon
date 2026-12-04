'use strict';
// Task rules (job 3, "task or moment"): a line about a kind of task, not a folder ("when writing a migration, …",
// "before cutting a release, …", "before every commit, …"), is shown as a reminder when a tool call does that task.
// A kept line may name its task (`task:<kind>`) or a trigger of its own (`onbash:` command, `onpath:` glob) in its comment.
// Reminders only, never a refusal (the guard decides refusals). Shown once per session + agent, like folder rules.
const path = require('node:path');
const store = require('./store');
const lines = require('./lines');
const SW = require('./shellwrites');
const scope = require('./scope');
const moment = require('./moment');
const { findSecrets } = require('./secrets');

const KINDS = {
  migration: {
    words: 'writing a migration',
    noun: /migrations?|schema changes?|database changes?/,
    verb: /migrating/,
  },
  release: {
    words: 'cutting a release',
    noun: /releases?|version bumps?|new versions?|publish(?:es)?|tags?/,
    verb: /releasing|publishing|tagging a (?:release|version)|bumping the version/,
  },
  commit: {
    words: 'committing',
    noun: /commits?/,
    verb: /committing/,
  },
};
const NAMES = Object.keys(KINDS);

// The kinds of task a line's words put it at. Needs a task cue, so "the release branch" or "fixup commits" are none.
function kindsOf(text) {
  const t = lines.visible(String(text || '')).replace(/\s*\([^()]*\)\s*$/, '').replace(/`[^`]*`/g, (m) => m.replace(/[a-z]/gi, 'x')).toLowerCase();
  const out = [];
  for (const k of NAMES) {
    const { noun, verb } = KINDS[k];
    const N = noun.source;
    const GER = '(?:writing|adding|creating|making|generating|cutting|doing|preparing|shipping|running|squashing)';
    const DET = '(?:every|each|a|an|the|any|new|your|our)';
    const cue = new RegExp(
      // strong cues: "when writing a database migration", "before every commit", "after a release"
      `\\b(?:when|whenever|before|after|while|during)\\s+(?:${DET}\\s+)*(?:${GER}\\s+(?:${DET}\\s+)*)?(?:[a-z][\\w-]*\\s+)?(?:${N})\\b(?![\\s-]+branch)` +
      // weak cues need a determiner or a gerund: "for every migration", "for each npm release", not "for schema changes"
      `|\\b(?:for|on|with)\\s+(?:(?:every|each|any|a|an|new)\\s+|${GER}\\s+(?:${DET}\\s+)*)(?:[a-z][\\w-]*\\s+)?(?:${N})\\b(?![\\s-]+branch)` +
      `|\\b(?:every|each|any|a new|new)\\s+(?:new\\s+)?(?:[a-z][\\w-]*\\s+)?(?:${N})\\s+(?:must|should|needs?|has to|have to|gets?|comes? with|is|are)\\b` +
      `|^(?:${N})\\s+(?:must|should|need|have to|are)\\b` +
      `|\\b(?:when|whenever|before|after|while)\\s+(?:${verb.source})\\b` +
      (k === 'commit' ? '|\\bcommit messages?\\b' : '') +
      (k === 'release' ? '|\\bto (?:cut|ship|tag|publish) a (?:release|version)\\b' : ''), 'i');
    if (cue.test(t)) out.push(k);
  }
  return out;
}

const MIGRATION_PATH = /(^|\/)(migrations?|migrate|alembic\/versions|db\/versions)\//i;

// What task a tool call does: { kind, what } or null.
function taskOfTool(dir, input) {
  const tool = input.tool_name, ti = input.tool_input || {};
  if (tool === 'Bash') {
    for (const s of SW.segments(String(ti.command || ''))) {
      const w = s.words.map((x, i) => (i === 0 ? path.basename(x) : x));
      let i = 0;
      while (['npx', 'pnpx', 'bunx'].includes(w[i]) || (['pnpm', 'yarn', 'bun', 'npm'].includes(w[i]) && ['exec', 'dlx', 'x'].includes(w[i + 1]))) i += ['npx', 'pnpx', 'bunx'].includes(w[i]) ? 1 : 2;
      const a = w.slice(i).filter((x) => !/^-/.test(x) || x === '-m');
      const c = a.join(' ');
      if (/^prisma migrate (dev|deploy|resolve|diff)\b|^(knex|sequelize|typeorm|drizzle-kit|mikro-orm) (migrate:make|migration:generate|migration:create|migration:run|migrate|generate)\b|^alembic (revision|upgrade|downgrade)\b|^(python3?|uv run|poetry run) manage\.py (makemigrations|migrate)\b|^(rails|bin\/rails) (g|generate) migration\b|^(rails|rake|bin\/rails) db:migrate\b/.test(c) ||
        /^(python3?) manage\.py (makemigrations|migrate)\b/.test(w.join(' '))) return { kind: 'migration', what: 'this command' };
      if (/^(npm|pnpm|yarn|bun) (version|publish)\b|^yarn npm publish\b|^gh release create\b|^changeset (version|publish)\b|^(release-it|standard-version|semantic-release)\b|^poetry (version|publish)\b|^cargo (publish|release)\b|^twine upload\b/.test(c)) return { kind: 'release', what: 'this command' };
      if (a[0] === 'git' && a[1] === 'tag' && a.length > 2 && !s.words.some((x) => /^(-l|--list|-d|--delete|-v|--verify|-n\d*)$/.test(x))) return { kind: 'release', what: 'this command' };
      if (a[0] === 'git' && a[1] === 'commit') return { kind: 'commit', what: 'this command' };
    }
    // a migration or changelog written by the shell (printf > …, tee, cp, mv)
    let targets = [];
    try { targets = SW.writeTargets(String(ti.command || '')); } catch { targets = []; }
    for (const t of targets) {
      const rel = moment.relOf(dir, t);
      if (!rel || rel.startsWith('..')) continue;
      if (MIGRATION_PATH.test(rel)) return { kind: 'migration', what: `this command (it writes ${rel})` };
      if (/(^|\/)(CHANGELOG|CHANGES)\.md$/i.test(rel)) return { kind: 'release', what: `this command (it writes ${rel})` };
    }
    return null;
  }
  if (!['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool)) return null;
  const file = ti.file_path || ti.notebook_path;
  if (!file) return null;
  const rel = moment.relOf(dir, file);
  if (!rel || rel.startsWith('..')) return null;
  if (MIGRATION_PATH.test(rel)) return { kind: 'migration', what: `this change to ${rel}` };
  if (/(^|\/)(CHANGELOG|CHANGES|HISTORY)\.md$/i.test(rel) && !/^\.claude\//.test(rel)) return { kind: 'release', what: `this change to ${rel}` };
  if (path.basename(rel) === 'package.json' || path.basename(rel) === 'pyproject.toml') {
    const news = tool === 'Write' ? [ti.content] : tool === 'MultiEdit' ? (ti.edits || []).map((e) => e.new_string) : [ti.new_string];
    const olds = tool === 'Edit' ? [ti.old_string] : tool === 'MultiEdit' ? (ti.edits || []).map((e) => e.old_string) : [null];
    const ver = (s) => (/^\s*"?version"?\s*[:=]\s*"([^"]+)"/m.exec(String(s || '')) || [])[1];
    for (let i = 0; i < news.length; i++) {
      const v = ver(news[i]);
      if (!v) continue;
      let was = ver(olds[i]);
      if (olds[i] == null) { try { was = ver(require('node:fs').readFileSync(path.isAbsolute(file) ? file : path.join(dir, file), 'utf8')); } catch { was = null; } }
      if (was && was !== v) return { kind: 'release', what: `this version bump in ${rel}` };
    }
  }
  return null;
}

// The trigger fields of a kept line's comment.
function triggersOf(entry) {
  const t = lines.taskOf((/<!--([\s\S]*?)-->/.exec(entry.text) || [])[1] || '') || { kinds: [], bash: [], paths: [] };
  return { ...t, kinds: t.kinds.filter((k) => NAMES.includes(k)) };
}

function customHit(dir, input, trig) {
  const tool = input.tool_name, ti = input.tool_input || {};
  if (tool === 'Bash' && trig.bash.length) {
    const G = require('./guard');
    if (G.bashHit(String(ti.command || ''), trig.bash)) return 'this command';
  }
  const file = ti.file_path || ti.notebook_path;
  if (file && trig.paths.length && ['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool)) {
    const rel = moment.relOf(dir, file);
    if (rel && !rel.startsWith('..') && trig.paths.some((g) => scope.matches(g, rel))) return `this change to ${rel}`;
  }
  return null;
}

// PreToolUse: the task rules that apply to this tool call and were not shown yet in this session + agent. Text or null.
function forTool(dir, st, input) {
  const task = taskOfTool(dir, input);
  const rules = [];
  let what = task ? task.what : null;
  const words = new Set();
  for (const e of store.entries(dir)) {
    let hit = false;
    if (e.id) {
      const trig = triggersOf(e);
      const c = customHit(dir, input, trig);
      if (c) { hit = true; what = what || c; }
      else if (task && trig.kinds.includes(task.kind)) hit = true;
    }
    if (!hit && task && kindsOf(e.text).includes(task.kind)) hit = true;
    if (!hit) continue;
    if (findSecrets(e.text).length) continue;
    rules.push({ ...e, key: 'task:' + scope.ruleKey(e), brief: scope.brief(e.text) });
    if (task) words.add(KINDS[task.kind].words);
  }
  if (!rules.length) return null;
  const fresh = moment.take(st, moment.seenKey(input), rules);
  if (!fresh.length) return null;
  const head = words.size ? `${what} is part of ${[...words].join(', ')}` : `${what} is the moment some rules name`;
  return `never-say-it-twice: ${head}; the project's rules for it (from ${[...new Set(fresh.map((r) => r.file))].join(', ')}). Follow them now:\n` +
    fresh.map((r) => `- ${r.brief}`).join('\n');
}

module.exports = { kindsOf, taskOfTool, triggersOf, forTool, NAMES };
