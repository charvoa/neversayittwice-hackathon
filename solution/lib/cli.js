'use strict';
// nsit: the only way the model writes project memory (Claude Code refuses Write/Edit into .claude/, see docs/spikes.md S2).
const fs = require('node:fs');
const path = require('node:path');
const lines = require('./lines');
const store = require('./store');
const git = require('./git');
const { findSecrets } = require('./secrets');
const { rank, conflicts } = require('./similarity');
const conditions = require('./conditions');
const scope = require('./scope');
const SW = require('./shellwrites');

const USAGE = `usage:
  nsit similar \'<rule text>\'                      lines that say the same or the opposite (run this first)
  nsit remember --rule R --because B --situation S --role R [--paths \'<folder>/**\'] [--scope S] [--ends kind=value] [--new] [--local]
      --local: keep it in CLAUDE.local.md (not tracked by git, this checkout only) when the user forbade changing tracked files
  nsit edit <m:id | file:line> --rule R --because B --situation S [--role R] [--ends kind=value|none] [--why W] [--withhold]
      --ends: the rule stops applying when ... branch_merged=<branch> | released=<version> | date_after=YYYY-MM-DD |
              file_exists=<path> | file_absent=<path> | commit_matches=<words> |
              file_contains=<path>:<text> | file_lacks=<path>:<text>; the plugin then retires it by itself
      --blocks "<command>" / --blocks-path "<glob>": a command or files the rule rules out; the plugin reminds, then refuses,
              before it happens again ("never run \`x\`" or "not \`y\`" in the rule is picked up by itself)
      --blocks-import "<package>" / --blocks-code "<name>": a package no code may import, or a call no code may add
              ("never import \`moment\`", "never call \`console.log\`"); checked in the code an edit adds
      --task migration|release|commit / --when "<command>" / --when-path "<glob>": the rule is for a task, shown as a
              reminder when that task happens ("when writing a migration, …" in the rule is picked up by itself)
  nsit forget <m:id | file:line> --why W [--withhold]
      --withhold: HISTORY.md records that a line changed, not its old wording (use it when the old line held a value
              that must not be copied anywhere, e.g. a credential the check did not catch)
  nsit move <m:id | file:line> --paths \'<folder>/**\'     a line that only applies to one folder goes to that folder's rule file
  nsit lint                                       check every instruction file (format, duplicates, contradictions, secrets)`;

const BOOL_FLAGS = new Set(['new', 'withhold', 'local']);
function parseArgs(argv) {
  const pos = [], opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq > 0) opt[a.slice(2, eq)] = a.slice(eq + 1);
      else if (!BOOL_FLAGS.has(a.slice(2)) && i + 1 < argv.length && !argv[i + 1].startsWith('--')) opt[a.slice(2)] = argv[++i];
      else opt[a.slice(2)] = true;
    } else pos.push(a);
  }
  return { pos, opt };
}

// The project root. Hooks get CLAUDE_PROJECT_DIR; Bash tool commands do not (SessionStart passes NSIT_PROJECT_DIR), and may run after a `cd` into a package,
// while every path nsit prints or takes (CLAUDE.md:3) is from the root. So: the variable, else the git top level, else the
// nearest folder above that holds this plugin's files (never the home folder), else the current folder.
function projectDir() {
  if (process.env.CLAUDE_PROJECT_DIR) return process.env.CLAUDE_PROJECT_DIR;
  if (process.env.NSIT_PROJECT_DIR && fs.existsSync(process.env.NSIT_PROJECT_DIR)) return process.env.NSIT_PROJECT_DIR; // from SessionStart
  const cwd = process.cwd();
  try {
    const r = require('node:child_process').spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd, encoding: 'utf8', timeout: 3000 });
    const top = r.status === 0 && String(r.stdout || '').trim();
    if (top && fs.existsSync(top)) return top;
  } catch { /* no git */ }
  const home = require('node:os').homedir();
  for (let d = cwd; ; d = path.dirname(d)) {
    if (d === home || path.dirname(d) === d) break;
    if (['.claude/memory', '.claude/rules/memory'].some((x) => fs.existsSync(path.join(d, x)))) return d;
  }
  return cwd;
}

function fail(code, msg) {
  const e = new Error(msg);
  e.exitCode = code;
  throw e;
}

function str(v) {
  return typeof v === 'string' ? v.trim() : '';
}

function endsFor(opt, dir, keep) {
  const spec = str(opt.ends);
  if (!spec) return keep || null;
  if (/^none$/i.test(spec)) return null;
  let ends;
  try { ends = conditions.parseSpec(spec); } catch (e) { fail(2, 'refused: ' + e.message); }
  const v = conditions.validate(dir, ends);
  if (!v.ok) fail(2, v.error);
  return v.ends;
}

// Matchers: what the rule's own words rule out, plus --blocks / --blocks-path; else the old line's (edit).
function guardFor(opt, rule, dir, keepGuard) {
  const G = require('./guard');
  const d = G.deriveAll(rule, dir);
  const blocks = str(opt.blocks);
  // `--blocks none`: no matcher at all, not even the one the words imply or the old line had (audit B-6).
  if (/^none$/i.test(blocks.trim())) return null;
  if (blocks) for (const alt of blocks.split(/\s*\|\|\s*|\s*,\s*(?=[a-z])/i)) {
    const seg = SW.segments(alt)[0];
    if (seg && seg.words.length && !d.bash.some((x) => x.join(' ') === seg.words.join(' '))) d.bash.push(seg.words);
  }
  const bp = str(opt['blocks-path']);
  if (bp) for (const g of bp.split(',').map((x) => x.trim()).filter(Boolean)) if (!d.paths.includes(g)) d.paths.push(g.replace(/^\.\//, ''));
  for (const [flag, list, ok] of [['blocks-import', d.imports, (x) => /^(?:@[\w.-]+\/)?[\w.-]+$/.test(x)], ['blocks-code', d.code, (x) => /^\.?[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*(?:\(\))?$/.test(x)]]) {
    const v = str(opt[flag]);
    // a method as people write it: `.toFixed(`, `toFixed(` -> `.toFixed()`, `toFixed()` (fresh-eyes F4)
    const clean = (y) => (flag === 'blocks-code' ? y.trim().replace(/\($/, '()') : y.trim());
    if (v) for (const x of v.split(',').map(clean).filter(Boolean)) { if (!ok(x)) fail(2, `refused: --${flag} takes ${flag === 'blocks-import' ? 'package names ("moment", "@scope/pkg")' : 'code names ("console.log", "Date.now()", ".toFixed()")'}, comma-separated.`); if (!list.includes(x)) list.push(x); }
  }
  const any = d.bash.length || d.paths.length || d.imports.length || d.code.length;
  if (!any && keepGuard) return keepGuard;
  return any ? d : null;
}

// Task triggers: --task <kind>, --when '<command>', --when-path '<glob>'; else the old line's (edit, move).
function taskFor(opt, keepTask) {
  const T = require('./tasks');
  const t = { kinds: [], bash: [], paths: [] };
  for (const k of str(opt.task).split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)) {
    if (!T.NAMES.includes(k)) fail(2, `refused: --task takes one of: ${T.NAMES.join(', ')} (or use --when '<command>' / --when-path '<glob>').`);
    if (!t.kinds.includes(k)) t.kinds.push(k);
  }
  for (const alt of str(opt.when).split(/\s*\|\|\s*/).filter(Boolean)) { const seg = SW.segments(alt)[0]; if (seg && seg.words.length) t.bash.push(seg.words); }
  for (const g of str(opt['when-path']).split(',').map((x) => x.trim().replace(/^\.\//, '')).filter(Boolean)) if (!t.paths.includes(g)) t.paths.push(g);
  if (!t.kinds.length && !t.bash.length && !t.paths.length) return keepTask || null;
  return t;
}

// A reason that says nothing (fresh-eyes F10): an empty word ("ok", "yes", "I said so"), or words the rule already
// says ("Use pnpm" because "we use pnpm"). Returns what is wrong, or null.
const EMPTY_REASON = /^(?:ok(?:ay)?|yes|yeah|yep|sure|fine|right|true|good|obviously|whatever|reasons?|so|because|i\s+said\s+so|(?:i|we)\s+(?:want|like|prefer)\s+(?:it|that|this)|that'?s\s+(?:it|the\s+way))$/i;
const REASON_STOP = new Set(('a an the it its this that these those is are was be been being we i you they he she our us my me ' +
  'to of for in on at by with and or as so do does did not no dont don\'t never always must should shall will would can ' +
  'only all any every each just also here there then than when').split(' '));
const stem = (w) => w.replace(/'s$/, '').replace(/(?:ing|ed|es|s)$/, '');
function weakReason(because, rule) {
  const why = String(because || '').replace(/^because\s+/i, '').replace(/[.!\s]+$/, '').trim();
  if (!why || EMPTY_REASON.test(why) || FILLER_BECAUSE.test(why)) return 'it gives no reason';
  const words = (t) => (String(t).toLowerCase().match(/[a-z0-9][a-z0-9'_.-]*[a-z0-9]|[a-z0-9]/g) || []).filter((w) => !REASON_STOP.has(w)).map(stem);
  const w = words(why);
  if (!w.length) return 'it gives no reason';
  const r = new Set(words(rule));
  if (w.every((x) => r.has(x))) return 'it only repeats the rule';
  return null;
}

// Provenance that says nothing (audit B-5): who asked instead of why, or no content at all.
const FILLER_BECAUSE = /^(?:(?:the\s+)?(?:user|person|team|client|boss|they|he|she|we|you)\s+(?:said\s+so|said|asked(?:\s+for\s+it)?|wants?(?:\s+it)?|requested(?:\s+it)?|decided(?:\s+so)?|prefers?(?:\s+it)?|told\s+(?:me|us)(?:\s+so)?)|as\s+(?:requested|asked|instructed|told|agreed|decided)|(?:it'?s|it\s+is|this\s+is)\s+(?:better|best|good|nicer|cleaner|preferred|required|the\s+rule|the\s+convention)|n\/?a|none|no\s+reason|tbd|todo|unknown|-+|\.+)\.?$/i;
const FILLER_SITUATION = /^(?:n\/?a|none|unknown|tbd|todo|-+|\.+|no\s+situation)\.?$/i;
// A capitalised name after citing / per / from / by / via (not a role word or a tool): "user, citing Marie".
const ROLE_WORDS = new Set(['Claude', 'Git', 'GitHub', 'GitLab', 'Slack', 'Jira', 'Linear', 'Notion', 'Confluence', 'README', 'The', 'A', 'An', 'Product', 'Tech', 'Engineering', 'Security', 'Design', 'Legal', 'Data', 'Ops', 'Platform', 'Support']);
function namedInRole(role) {
  for (const m of String(role).matchAll(/\b(?:citing|per|from|by|via|according to|for|on behalf of|with)\s+([A-Z][a-z]+)\b/g)) if (!ROLE_WORDS.has(m[1])) return true;
  return false;
}

// A personal name in the rule, reason or situation (session 21, Haiku Roles-1: "<Name>, the tech lead, set this"). Narrow
// on purpose: a capitalised word next to a role word, after a role word, or before said/asked/decided. Known tools,
// teams and products (ROLE_WORDS, plus anything that is not a plain capitalised word) never count.
const ROLE_NOUN = '(?:lead|manager|owner|engineer|developer|designer|architect|head|director|cto|ceo|cfo|coo|vp|pm|founder|reviewer|maintainer|boss|admin|analyst|consultant|contractor|intern)';
const NAME_RES = [
  new RegExp(String.raw`\b([A-Z][a-z]+),?\s+(?:the|our|a|my|their|your)\s+(?:[\w-]+\s+){0,2}` + ROLE_NOUN + String.raw`\b`, 'g'),
  // also set off by a comma or a bracket: "the tech lead, <Name>, asked", "the manager (<Name>)" (session 22, Roles-2)
  new RegExp(String.raw`\b` + ROLE_NOUN + String.raw`(?:,\s*|\s*\(\s*|\s+)([A-Z][a-z]+)\b`, 'g'),
  /\b([A-Z][a-z]+)\s+(?:said|says|asked|asks|wants|wanted|decided|decides|told|requested|insisted|prefers|preferred|agreed)\b/g,
];
const NOT_NAMES = new Set([...ROLE_WORDS, 'Postgres', 'Zod', 'Stripe', 'React', 'Node', 'Docker', 'Python', 'Ruby', 'Go', 'Rust', 'Java', 'Swift', 'Apple', 'Google', 'Microsoft', 'Amazon', 'Team', 'Management', 'Marketing', 'Finance', 'Sales', 'Everyone', 'Nobody', 'Somebody', 'Someone', 'Customer', 'Client', 'User', 'Users', 'Our', 'Their', 'This', 'That', 'It', 'He', 'She', 'They', 'We', 'You', 'Upstream', 'CI', 'QA', 'Release']);
function personalName(text) {
  for (const re of NAME_RES) for (const m of String(text).matchAll(re)) if (!NOT_NAMES.has(m[1])) return m[1];
  return null;
}

function buildLine(opt, id, dir, keepEnds, keepGuard, keepRole, keepTask) {
  const paths = str(opt.paths) ? str(opt.paths).split(',').map((s) => s.trim()).filter(Boolean) : null;
  const l = {
    rule: str(opt.rule),
    because: str(opt.because),
    role: str(opt.role) || keepRole || '', // never invented (audit B-5): asked for below when unknown
    date: store.today(),
    situation: str(opt.situation),
    scope: str(opt.scope) || (paths ? paths.join(', ') : 'the whole project'),
    commit: git.headSha(dir),
    id,
  };
  const ends = endsFor(opt, dir, keepEnds);
  if (ends) l.ends = ends;
  const guard = guardFor(opt, l.rule, dir, keepGuard);
  if (guard) l.guard = guard;
  const task = taskFor(opt, keepTask);
  if (task) l.task = task;
  const all = [l.rule, l.because, l.situation, l.scope, l.role, str(opt.why), str(opt.blocks), str(opt['blocks-path']), str(opt['blocks-import']), str(opt['blocks-code']), str(opt.when), str(opt['when-path']), str(opt.ends), str(opt.paths)].join('\n');
  const sec = findSecrets(all, { projectDir: dir });
  if (sec.length) fail(2, `refused: the text contains what looks like a credential (${[...new Set(sec.map((s) => s.kind))].join(', ')}). Nothing secret is ever kept. Rewrite it without the value, e.g. "the staging password (kept outside the repo)".`);
  const miss = lines.missing(l).filter((k) => k !== 'role'); // the role has its own message below
  if (miss.length) fail(2, `refused: missing ${miss.map((k) => '--' + k).join(', ')}. Every kept line says the rule, why (--because), the situation it came from (--situation) and where it applies.`);
  if (!l.role) fail(2, 'refused: missing --role: who this line comes from, as a role: "user" when the person said or decided it ("user, citing the tech lead" when they pass on someone\'s call), "Claude, after a failed command" for your own lesson, "Claude, from the git history" for a fix after a rename.');
  if (/^(you|i)\b/i.test(l.role) || /\b[A-Z][a-z]+ [A-Z][a-z]+\b/.test(l.role) || namedInRole(l.role)) fail(2, 'refused: --role is a role ("user", "user, citing the tech lead"), never a personal name.');
  for (const k of ['rule', 'because', 'situation']) {
    if (personalName(l[k])) fail(2, `refused: --${k} names a person. No personal name anywhere in a kept line: say the role instead (e.g. "the tech lead set this convention"), and put who it came from in --role ("user, citing the tech lead").`);
  }
  if (FILLER_BECAUSE.test(l.because.replace(/^because\s+/i, '').trim()) || /^because\.?$/i.test(l.because.trim())) fail(2, 'refused: --because must give the reason itself (what makes the rule right here, e.g. "npm ignores pnpm\'s lockfile and installs untested versions"), not who asked or a filler. If there is no reason, ask the person.');
  const weak = weakReason(l.because, l.rule);
  if (weak) fail(2, `refused: --because "${l.because}": ${weak}. Give what makes the rule right here, what breaks without it (e.g. "npm ignores pnpm's lockfile and installs untested versions"). If there is no reason, ask the person.`);
  if (FILLER_SITUATION.test(l.situation.trim())) fail(2, 'refused: --situation must say what was happening when this came up (e.g. "while adding the checkout API").');
  return { l, paths, text: lines.format(l) };
}

function describe(m) {
  const tag = m.id ? ` m:${m.id}` : '';
  return `  [${m.kind}] ${m.file}:${m.line}${tag}  ${lines.visible(m.text).slice(0, 160)}\n      why: ${m.why}`;
}

function cmdSimilar(pos, opt, out) {
  const text = pos.slice(1).join(' ') || str(opt.rule);
  if (!text) fail(2, USAGE);
  const dir = projectDir();
  const sp = str(opt.paths) ? str(opt.paths).split(',').map((s) => s.trim()).filter(Boolean) : null;
  const found = rank(text, store.entries(dir), sp ? { file: '.claude/rules/memory/new.md', paths: sp } : null).slice(0, 5);
  if (!found.length) { out('no similar line: add it with nsit remember.'); return 0; }
  out('similar lines (a contradiction or duplicate must be edited in place, not added again):');
  for (const m of found) out(describe(m));
  const first = found.find((m) => m.kind !== 'related');
  if (first) out(`\nnext: nsit edit ${first.file}:${first.line} --rule \'...\' --because \'...\' --situation \'...\' --why \'...\'`);
  return 0;
}

// HISTORY.md rows for rules that ended: [{ date, why, entry }] (a withheld wording is skipped).
function endedRows(dir) {
  const t = store.readText(dir, store.HISTORY);
  if (t == null) return [];
  const out = [];
  t.split('\n').forEach((row, i) => {
    const m = /^- (\d{4}-\d{2}-\d{2}): ended in [^:]+: "(.*)"\. Why: (.*)$/.exec(row);
    if (m) out.push({ date: m[1], why: m[3], entry: { file: store.HISTORY, line: i + 1, text: '- ' + m[2] } });
  });
  return out.slice(-200);
}

// The end the words give ("until v2 ships" -> released=2, "until the redesign branch is merged" -> branch_merged=redesign
// when that branch exists), for the refusal to name (session 22, Haiku J2c #2 dropped the rule after a refusal without it).
const endsSaid = (dir, text) => require('./expiry').endsSaid(dir, text);

// The fixed part of each --paths glob (`src/api/**` -> `src/api`) must exist in the project: a rule file for a folder the
// project does not have loads for nothing (session 22, the video take: Claude passed the usage example `src/api/**`).
function missingPaths(dir, paths) {
  return (paths || []).filter((g) => {
    const parts = [];
    for (const p of String(g).replace(/^\.\//, '').split('/')) { if (!p || /[*?[{]/.test(p)) break; parts.push(p); }
    return parts.length > 0 && !fs.existsSync(path.join(dir, ...parts));
  });
}
function refuseMissing(dir, paths, out) {
  const miss = missingPaths(dir, paths);
  if (!miss.length) return false;
  out(`not added: --paths ${miss.map((g) => `'${g}'`).join(', ')}: no such folder or file in this project (not in this project's tree). ` +
    'Name a folder that exists (look with ls or git ls-files), or leave --paths out so the rule applies to the whole project.');
  return true;
}

function cmdRemember(pos, opt, out) {
  const dir = projectDir();
  const local = opt.local === true;
  if (local && str(opt.paths)) {
    out('refused: --local keeps the line in CLAUDE.local.md (this checkout only, not tracked); a --paths rule file under .claude/rules is shared with the project. Use one or the other.');
    return 2;
  }
  if (!str(opt.paths) && !str(opt.scope)) {
    const named = scope.folderScope(dir, str(opt.rule));
    const glob = named || scope.topicScope(dir, str(opt.rule));
    if (glob) {
      out(`not added: this rule ${named ? 'names one folder' : "is about this project's migrations, which all live in one folder"} (${glob.replace(/\/\*\*$/, '')}). If it only applies there, run the same command with --paths "${glob}" ` +
        '(it then loads only when files there are touched). If it really applies everywhere, run it again with --scope "the whole project".');
      return 3;
    }
  }
  // The words say the rule ends ("until v2 ships") and no --ends says when: it would never retire (session 22, Haiku J2c).
  if (!str(opt.ends) && [str(opt.rule), str(opt.situation)].some((t) => require('./capture').hasEnd(t))) {
    const said = endsSaid(dir, [str(opt.rule), str(opt.situation)].join('\n'));
    out('not added: this rule says it ends ("until …") but has no --ends, so it would never retire. Run the same command with ' +
      (said ? `--ends ${said} (what the words say), or another of ` : '') +
      require('./text').ENDS_HOW + '. Use the exact branch name or version. If it never ends on its own, add --ends none.');
    return 2;
  }
  const { text, paths, l } = buildLine(opt, lines.newId(), dir);
  if (paths && refuseMissing(dir, paths, out)) return 3;
  {
    const all = rank(l.rule + ', because ' + l.because, store.entries(dir), paths ? { file: '.claude/rules/memory/new.md', paths } : null).filter((m) => m.kind !== 'related');
    // --new overrides a contradiction only: a duplicate is never kept twice (session 22). Duplicates are listed first.
    const dups = all.filter((m) => m.kind === 'duplicate');
    const hits = opt.new === true ? dups : [...dups, ...all.filter((m) => m.kind !== 'duplicate')];
    if (hits.length) {
      out(dups.length
        ? 'not added: this rule repeats a line that is already kept (the same rule, even if worded differently). Change that line in place instead:'
        : 'not added: this rule contradicts a line that is already kept. Change that line in place instead:');
      for (const m of hits.slice(0, 3)) out(describe(m));
      // A shell command: single quotes, so backticks and $ in the rule are not run (session 19); --role, which an edit of
      // a line without one needs.
      const q = (v) => "'" + String(v).replace(/'/g, '’') + "'";
      out(`\nnext: nsit edit ${hits[0].file}:${hits[0].line} --rule ${q(l.rule)} --because ${q(l.because)} --situation ${q(l.situation)}` +
        (l.role ? ` --role ${q(l.role)}` : '') + ' --why \'...\'');
      if (!dups.length) out('(only if it really is a different rule: run the same remember command again with --new)');
      return 3;
    }
  }
  if (opt.new !== true) {
    // A rule that ended is not brought back silently (audit B-10): say when and why it ended.
    const ended = endedRows(dir);
    const back = ended.length ? rank(l.rule + ', because ' + l.because, ended.map((x) => x.entry)).filter((m) => m.kind === 'duplicate') : [];
    if (back.length) {
      const x = ended.find((h) => h.entry.line === back[0].line);
      out(`not added: a line like this ended on ${x.date} (${store.HISTORY}:${x.entry.line}). Why it ended: ${x.why}`);
      out('If it applies again (the user said so), run the same remember command again with --new.');
      return 3;
    }
  }
  const r = paths ? store.addScopedLine(dir, paths, text) : store.addProjectLine(dir, text, { local });
  out(`kept m:${l.id} in ${r.file}:${r.line}` + (local ? ' (not tracked by git: only this checkout, loaded in every session here)' : '') + (l.ends ? ` (ends when ${conditions.describe(l.ends)}: the plugin retires it by itself)` : '') + guardNote(l));
  return 0;
}

function taskNote(l) {
  const kinds = require('./tasks').kindsOf(l.rule);
  const t = l.task || { kinds: [], bash: [], paths: [] };
  const all = [...new Set([...t.kinds, ...kinds])];
  const what = [...all.map((k) => ({ migration: 'a migration is written', release: 'a release is cut', commit: 'a commit is made' }[k])),
    ...t.bash.map((w) => '`' + w.join(' ') + '` runs'), ...t.paths.map((g) => g + ' is edited')];
  return what.length ? ` (shown when ${what.join(', or ')})` : '';
}

function guardNote(l) {
  if (!l.guard) return taskNote(l);
  const what = [...l.guard.bash.map((w) => '`' + w.join(' ') + '`'), ...l.guard.paths.map((g) => g),
    ...(l.guard.imports || []).map((x) => 'imports of ' + x), ...(l.guard.code || []).map((x) => 'code using ' + x)].join(', ');
  return ` (guards ${what}: reminder at the first break, refused after that${/\bnever\b|\balone\b|must not/i.test(l.rule) ? '; refused at once, it says never' : ''})` + taskNote(l);
}

function cmdEdit(pos, opt, out) {
  const ref = pos[1];
  if (!ref) fail(2, USAGE);
  const dir = projectDir();
  const target = store.find(dir, ref);
  const old = lines.parse(target.text);
  // An edit keeps who the line came from unless --role says otherwise.
  // A new wording that no longer rules anything out lifts the ban: the old matcher goes with it (audit B-6).
  const lifts = old && old.guard && str(opt.rule) && str(opt.rule) !== old.rule && !require('./guard').negates(str(opt.rule));
  const { text, l } = buildLine(opt, target.id || lines.newId(), dir, conditions.endsOf(target.text), lifts ? null : old && old.guard, old && old.role, old && old.task);
  // Fixing a stale line: the new line must not name what no longer exists (HISTORY.md keeps the old wording; --why may say it).
  let gone = null;
  try { gone = require('./anchors').stale(dir).find((s) => s.file === target.file && s.line === target.line); } catch { gone = null; }
  // The old name as a whole token, not inside a longer name: db:seed is not seed (fresh-eyes F1).
  const esc = gone ? gone.anchor.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';
  const still = gone && new RegExp(`(^|[^A-Za-z0-9_:./@-])${esc}(?![A-Za-z0-9_:@-]|[./][A-Za-z0-9_])`).test(lines.visible(text));
  if (still) {
    fail(2, `refused: the new line still names ${gone.anchor.name}, which is out of date (${gone.fix.why}). Say what holds now in --rule and --because; ` +
      'the old name goes to HISTORY.md by itself (you may mention it in --why).');
  }
  const r = store.replace(dir, ref, text, { why: str(opt.why) || 'reworded (no reason given)', withhold: opt.withhold === true });
  out(`edited ${r.file}:${r.line} in place (m:${l.id}); the old line is in ${store.HISTORY}` + guardNote(l));
  return 0;
}

function cmdForget(pos, opt, out) {
  const ref = pos[1];
  if (!ref) fail(2, USAGE);
  const dir = projectDir();
  const why = str(opt.why);
  if (!why) fail(2, 'refused: say why the rule no longer applies (--why).');
  if (findSecrets(why, { projectDir: dir }).length) fail(2, 'refused: --why contains what looks like a credential.');
  const r = store.forget(dir, ref, { why, withhold: opt.withhold === true });
  out(`removed ${r.file}:${r.line}; recorded in ${store.HISTORY}`);
  return 0;
}

function cmdMove(pos, opt, out) {
  const ref = pos[1];
  const paths = str(opt.paths) ? str(opt.paths).split(',').map((s) => s.trim()).filter(Boolean) : null;
  if (!ref || !paths) fail(2, USAGE);
  const dir = projectDir();
  if (findSecrets(paths.join(' '), { projectDir: dir }).length) fail(2, 'refused: --paths contains what looks like a credential.');
  const e = store.find(dir, ref);
  let text = e.text;
  const p = e.id && lines.parse(e.text);
  if (p) {
    const l = { ...p, scope: paths.join(', ') };
    if (p.ends) { l.ends = conditions.endsOf(e.text); delete l.endsText; if (p.endsText) l.endsText = p.endsText; }
    text = lines.format(l);
  }
  if (refuseMissing(dir, paths, out)) return 3;
  const r = store.move(dir, ref, paths, text);
  out(`moved ${r.from} → ${r.to}:${r.line}; it now loads only when files under ${paths.join(', ')} are touched (recorded in ${store.HISTORY})`);
  return 0;
}

function realDate(d) {
  const [y, m, day] = d.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, day));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === day;
}
// One day of slack: the person's local date may be ahead of UTC.
function tomorrow() { return new Date(Date.now() + 86400000).toISOString().slice(0, 10); }
// The line number of a <!-- with no --> after it, outside fenced code; else 0.
function unclosedComment(text) {
  let inCode = false, open = 0;
  const rows = text.split('\n');
  for (let i = 0; i < rows.length; i++) {
    let t = rows[i];
    if (!open && /^\s*(```|~~~)/.test(t)) { inCode = !inCode; continue; }
    if (inCode) continue;
    for (;;) {
      if (open) { const c = t.indexOf('-->'); if (c < 0) break; open = 0; t = t.slice(c + 3); continue; }
      const o = t.replace(/`[^`]*`/g, (x) => ' '.repeat(x.length)).indexOf('<!--');
      if (o < 0) break;
      open = i + 1; t = t.slice(o + 4);
    }
  }
  return open;
}

function lintProblems(dir) {
  const problems = [];
  const all = store.entries(dir);
  for (const e of all) {
    if (!e.id) continue;
    const p = lines.parse(e.text);
    if (!p) { problems.push(`${e.file}:${e.line} m:${e.id} is not in the kept format: "- <rule>, because <reason>. (<role>, <date>, <situation>; applies to <scope>) <!-- m:id -->"`); continue; }
    const miss = lines.missing(p);
    if (miss.length) problems.push(`${e.file}:${e.line} m:${e.id} is missing: ${miss.join(', ')}`);
    const weak = p.because && p.rule ? weakReason(p.because, p.rule) : null;
    if (weak) problems.push(`${e.file}:${e.line} m:${e.id} has a weak reason (${weak}): ask the person why, then \`nsit edit ${e.id} --because \'<reason>\'\``);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) problems.push(`${e.file}:${e.line} m:${e.id} has no date`);
    else if (!realDate(p.date)) problems.push(`${e.file}:${e.line} m:${e.id} has an impossible date (${p.date})`);
    else if (p.date > tomorrow()) problems.push(`${e.file}:${e.line} m:${e.id} has a date in the future (${p.date})`);
  }
  // The same m: id on two lines: edit, forget and the guard would only ever see the first (audit B-11).
  const byId = new Map();
  for (const e of all) if (e.id) byId.set(e.id, [...(byId.get(e.id) || []), e]);
  for (const [id, es] of byId) if (es.length > 1) problems.push(`duplicate id m:${id} on ${es.map((e) => `${e.file}:${e.line}`).join(' and ')}: give one of them a new id or remove it`);
  // An unclosed <!-- hides every line after it from the model that reads the file.
  for (const f of store.instructionFiles(dir)) {
    const t = store.readText(dir, f);
    if (t == null) continue;
    const open = unclosedComment(t);
    if (open) problems.push(`${f}:${open} opens a <!-- comment that is never closed: everything after it is hidden`);
  }
  for (const c of conflicts(all)) problems.push(`${c.kind}: ${c.a.file}:${c.a.line} and ${c.b.file}:${c.b.line} (${c.why})`);
  for (const f of [...store.instructionFiles(dir), store.HISTORY]) {
    const t = store.readText(dir, f);
    if (t == null) continue;
    const s = findSecrets(t, { projectDir: dir });
    if (s.length) problems.push(`${f}: contains what looks like a credential (${[...new Set(s.map((x) => x.kind))].join(', ')})`);
  }
  for (const f of require('./size').longFiles(dir)) problems.push(`${f.file} is ${f.lines} lines, over the ${require('./size').LIMIT}-line budget: move folder-only lines to their rule file (\`nsit move\`), merge duplicates, cut lines that change nothing`);
  return { problems, count: all.length };
}

function cmdLint(pos, opt, out) {
  const dir = projectDir();
  const { problems, count } = lintProblems(dir);
  if (!problems.length) { out(`nsit lint: clean (${count} lines checked)`); return 0; }
  out(`nsit lint: ${problems.length} problem(s)`);
  for (const p of problems) out('  ' + p);
  return 1;
}

function main(argv, out = (s) => process.stdout.write(s + '\n')) {
  const { pos, opt } = parseArgs(argv);
  const cmds = { similar: cmdSimilar, remember: cmdRemember, edit: cmdEdit, forget: cmdForget, move: cmdMove, lint: cmdLint };
  const fn = cmds[pos[0]];
  if (!fn) { out(USAGE); return 2; }
  try {
    return fn(pos, opt, out);
  } catch (e) {
    out(e.exitCode ? e.message : `nsit: ${e.message}`);
    return e.exitCode || 1;
  }
}

module.exports = { main, lintProblems, parseArgs, USAGE, weakReason };
