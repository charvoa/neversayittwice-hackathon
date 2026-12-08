'use strict';
// Stop a rule being broken again (J6). Every instruction line that rules out a command or a path gets a matcher:
// from its trailing comment (`bash:` / `path:`) or from its own words ("never run `x`", "not `y`", "leave dir/ alone").
// The ladder: first break -> a reminder; second break, or a hard kept rule ("never", "leave X alone") -> deny.
// The person's own lines (no m: id) always start at the reminder; the next break within 7 days is refused.
// The only override is `/never-say-it-twice:allow <id> once`, typed by the person (UserPromptSubmit only).
// Private state holds counts and grants keyed by rule id, never text.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const lines = require('./lines');
const store = require('./store');
const SW = require('./shellwrites');
const { matches } = require('./scope');
const sim = require('./similarity');
const { P, clip } = require('./text');
const C = require('./content');

const NEG = /\b(never|not|don'?t|do not|doesn'?t|must not|mustn'?t|avoid|instead of|rather than|stop)\b/i;
// Prose that negates a duty, not an action (audit D-1): "do not forget to run X", "you don't have to run X", "it is not
// necessary to edit p/". Blanked (same length) before looking for a negation, so only a real ban is left.
const NOT_BAN = /\b(?:do not|don'?t|never|not)\s+(?:forget|fail|hesitate|neglect|omit)\b|\b(?:do not|don'?t|does not|doesn'?t|not)\s+(?:have|need|got)\s+to\b|\bneed not\b|\bnot\s+(?:necessary|needed|required|mandatory|essential)\b/gi;
const unduty = (s) => s.replace(NOT_BAN, (m) => ' '.repeat(m.length));
const negates = (s) => NEG.test(unduty(s));
const LEAVE = /\bleave\b[\s\S]*\b(alone|untouched|as it is|as is)\b|\bread-only\b|\buntouched\b|\boff-limits\b|\bhands off\b/i;
const EDIT_CUE = /\b(edit|edits|editing|edited|hand-edit|touch|touched|untouched|modify|modifies|change|changes|write|writes|overwrite|delete|remove|alone|rename|move|read-only|off-limits)\b/i;
const STOPW = new Set(['in', 'on', 'at', 'the', 'a', 'an', 'here', 'there', 'because', 'unless', 'without', 'for', 'with', 'against', 'by', 'to', 'or', 'and', 'ever', 'again', 'anymore', 'locally', 'now', 'is', 'are', 'it', 'this', 'that']);
const RUN_ONLY = /\b(run|runs|running|execute|invoke)\b/i;
const RUN_CUE = /\b(run|runs|running|execute|call|invoke|use)\b/i;
const HARD = /\bnever\b|\bleave\b[\s\S]*\b(alone|untouched)\b|\boff-limits\b|\b(do not|don'?t) (ever )?touch\b|\bmust not\b|\bmustn'?t\b|\bunder no circumstances\b/i;
const CLI = new Set(['npm', 'pnpm', 'yarn', 'bun', 'npx', 'pip', 'pip3', 'poetry', 'uv', 'pipenv', 'conda', 'docker', 'kubectl', 'terraform', 'prisma']);
const PM = new Set(['npm', 'pnpm', 'yarn', 'bun']);
const BOUNDARY = /[,;:.(—]|\s-\s/g;
// Words after an import verb or a negation that are never a package name.
const BARE_SKIP = /^(it|them|any|anything|something|one|a|an|its|their|our|your|only|just|always|never|be|do|run|use|edit|touch|change|write|commit|push|add|import|so|more|less|all|every|each|yet|ask|asking|too|much|many|that|this|these|those|what|how|when|where|why|who|by|hand|manually|directly|again|here|there|over|before|after|unless|until|without|with|from|of|as|if|or|and|but)$/i;
// Concern 2: words that name a kind of thing, not a package or a command ("raw SQL", "ui components", "the default
// export", `any`), and code identifiers (`setTimeout`, `useEffect`, `UserService`), never become a matcher.
const COMMON = new Set(['any', 'all', 'raw', 'ui', 'core', 'common', 'shared', 'util', 'utils', 'helper', 'helpers', 'lib', 'api', 'type', 'types',
  'data', 'config', 'default', 'global', 'globals', 'local', 'plain', 'new', 'old', 'custom', 'native', 'base', 'main', 'index', 'app', 'src',
  'test', 'tests', 'spec', 'mock', 'mocks', 'style', 'styles', 'state', 'store', 'model', 'models', 'service', 'services', 'client', 'server',
  'module', 'modules', 'component', 'components', 'async', 'sync', 'sql', 'json', 'css', 'html', 'string', 'number', 'object', 'array', 'null',
  'undefined', 'true', 'false', 'var', 'let', 'const', 'function', 'class', 'self', 'stuff', 'thing', 'things', 'code', 'file', 'files',
  'utilities', 'utility', 'inline', 'magic', 'hardcoded', 'hard-coded', 'direct', 'manual', 'internal', 'external', 'legacy', 'deprecated',
  'private', 'public', 'static', 'dynamic', 'random', 'relative', 'absolute', 'nested', 'deep', 'single', 'multiple', 'extra', 'other',
  // environments and value types (fresh-eyes F8: "never use prod", "never use `float`")
  'prod', 'production', 'staging', 'dev', 'development', 'float', 'floats', 'int', 'integer', 'integers', 'double', 'decimal', 'bool',
  'boolean', 'char', 'long', 'short', 'byte', 'bytes', 'str', 'dict', 'list', 'tuple']);
// Verbs: "do not rename …", "never deploy …" name an action, not a package (import matchers only; a backticked
// `release` after "run" is still a command).
const VERBS = new Set(['rename', 'edit', 'change', 'touch', 'modify', 'delete', 'remove', 'move', 'add', 'call', 'commit', 'push', 'merge',
  'deploy', 'ship', 'release', 'break', 'skip', 'write', 'create', 'update', 'upgrade', 'downgrade', 'bump', 'publish', 'force', 'rewrite',
  'refactor', 'hardcode', 'run', 'use', 'import', 'install', 'test', 'build', 'start', 'stop', 'restart', 'reset', 'drop', 'reformat', 'format']);
const junkWord = (w) => COMMON.has(String(w).toLowerCase()) || /[a-z][A-Z]/.test(w);
// "use raw SQL", "use plain fetch": a bare word followed by another word is an adjective, not a package name.
const FOLLOW_OK = new Set([...STOPW, 'library', 'package', 'module', 'lib', 'sdk', 'gem', 'crate', 'client', 'directly', 'instead', 'anywhere', 'anymore', 'ever', 'from', 'outside', 'inside', 'as', 'yet', 'either',
  'too', 'so', 'which', 'since', 'if', 'when', 'nor', 'but', 'then', 'please', 'any', 'nowhere', 'here', 'there', 'over', 'unless']);
function modifies(text, end) {
  const n = /^[ \t]+([A-Za-z][\w-]*)/.exec(text.slice(end));
  return !!n && !FOLLOW_OK.has(n[1].toLowerCase());
}
// One file named by itself (audit D-10): `package-lock.json`, `.env.example`, schema.prisma.
const FILE_EXT = String.raw`(?:ts|tsx|js|jsx|mjs|cjs|json|jsonc|lock|ya?ml|toml|md|mdx|py|rb|go|rs|java|kt|swift|sh|css|scss|html|sql|prisma|proto|graphql|gql|xml|ini|cfg|conf|env|example|sample|txt|csv|snap|tf|gradle|properties|plist|pbxproj|sln|csproj)`;
const FILE_NAME = new RegExp(String.raw`^\.?[\w-]+(?:\.[\w-]+)*\.${FILE_EXT}$|^\.env(?:\.[\w-]+)*$`, 'i');
const FILE_BAN_BEFORE = /\b(?:never|don'?t|do not|must not|mustn'?t|should not|avoid|no)\s+(?:[a-z-]+\s+){0,2}?(?:edit|edits|editing|hand-edit|touch|modify|change|write to|overwrite|delete|remove|rename|move|commit)\s+(?:the\s+|any\s+)?(?:files?\s+)?(?:`x*`\s*(?:,|or|and|nor)\s*)*$/i;
const FILE_BAN_AFTER = /^\s*(?:(?:is|are)\s+)?(?:read-only|off-limits|untouched|alone)\b|^\s+(?:(?:by|with)\s+hand|manually)\b/i;
function fileBan(masked, at, len) {
  const lead = masked.slice(Math.max(0, at - 120), at);
  return FILE_BAN_BEFORE.test(lead) || (/\b(?:never|don'?t|do not|must not)\b/i.test(lead.slice(-60)) && FILE_BAN_AFTER.test(masked.slice(at + len, at + len + 30)));
}
const SCOPED = /^@[a-z0-9][\w.-]*\/[a-z0-9][\w.-]*$/i;
const GRANT_TTL_MS = 60 * 60 * 1000;
const OWN_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

function ruleText(entry) {
  const p = lines.parse(entry.text);
  if (p) return { p, rule: p.rule };
  return { p: null, rule: lines.visible(entry.text) };
}

// Mask backtick spans so punctuation inside them doesn't split clauses.
function mask(s) {
  return s.replace(/`[^`]*`/g, (m) => '`' + 'x'.repeat(m.length - 2) + '`');
}

// The clause (between punctuation) around position i.
function clauseAt(masked, i) {
  let start = 0, end = masked.length, m;
  BOUNDARY.lastIndex = 0;
  while ((m = BOUNDARY.exec(masked))) {
    // a dot inside a word (file.ts, v1.2) is not a boundary
    if (m[0] === '.' && /\w/.test(masked[m.index + 1] || '')) continue;
    if (m.index < i) start = m.index + m[0].length;
    else { end = m.index; break; }
  }
  return { start, end };
}

// "Do not add `x/`", "never put code in x/": the line wants x absent, so x missing is the line obeyed.
const MAKE_CUE = /\b(add|adds|adding|create|creating|introduce|put|make|reintroduce|restore|recreate|bring back|commit|check in|use|using)\b/i;
function bansCreating(raw, i) {
  const masked = mask(raw);
  const { start, end } = clauseAt(masked, i);
  const clause = masked.slice(start, end);
  return negates(masked.slice(start, i)) && MAKE_CUE.test(clause.replace(/`x*`/g, ' '));
}

function isNegative(masked, raw, i) {
  const { start, end } = clauseAt(masked, i);
  const before = masked.slice(start, i);
  return negates(before) || LEAVE.test(raw.slice(start, end));
}

function looksLikeCommand(span) {
  const w = span.trim().split(/\s+/);
  return /^[a-z0-9][\w.@-]*$/i.test(w[0]) && !/[(){}=<>]/.test(span) && !/^\d/.test(w[0]);
}

function toGlob(dir, p) {
  let g = p.replace(/^\.\//, '').replace(/[.,;:]+$/, '');
  if (!g || g.includes('://')) return null;
  if (/[*?]/.test(g)) return g;
  if (g.endsWith('/')) return g + '**';
  try { if (fs.statSync(path.join(dir, g)).isDirectory()) return g + '/**'; } catch { /* not there */ }
  if (/\.[A-Za-z0-9]+$/.test(path.basename(g))) return g;
  return g + '/**';
}

function words(cmd) {
  const s = SW.segments(cmd);
  return s.length ? s[0].words : [];
}

// "Don't change src/api without review" is a condition, not a ban: no matcher for it.
const CONDITIONAL = /\b(without|unless|except|only if|only when|before|first ask|check with)\b/i;
// In the project's own lines, a ban that holds only somewhere or sometimes ("in CI", "to main", "with --watch",
// "until the redesign merges", "on Fridays") is left to Claude: a matcher would catch every normal use too.
const PLACE = String.raw`\b(?:in|on|to|into|against|from)\s+(?:the\s+|a\s+|any\s+)?(?:ci|cd|main|master|prod|production|staging|release|live|remote|origin|fridays?|weekends?|mondays?|tuesdays?|wednesdays?|thursdays?|saturdays?|sundays?)\b|\b(?:on|to|into|onto)\s+(?:the\s+|a\s+|any\s+)?(?:shared|protected|public|team|common|long-lived|other\s+people'?s?)\s+branch(?:es)?\b|\bwith\s+--?[a-z]`;
const TIME = String.raw`\b(?:when|whenever|while|during|if|outside|in the middle of)\b`;
const QUALIFIED = new RegExp(`${PLACE}|${TIME}|\\b(?:until|till|after)\\b`, 'i');
// A kept line's "until X" is its end condition (retired by the sweep) and its "when releasing" names the situation,
// so only a place qualifies it: a branch, an environment, a flag (audit D-5).
const KEPT_QUALIFIED = new RegExp(PLACE, 'i');
const firstClause = (raw) => String(raw).split(/;|\s[—–-]\s|,?\s+because\b|,?\s+since\b|:\s/i)[0];

// Matchers a line's own words imply. own: the line is the person's own (unmarked), so only an explicit,
// unqualified object counts: no pronoun fallback ("edit them"), no qualifier.
// A qualifier counts for its own sentence only: "Never edit generated/ by hand. The generator runs in CI." keeps the ban.
// When no sentence is qualified the whole text is read at once (a pronoun may point to the sentence before).
function qualified(raw, own) {
  return CONDITIONAL.test(raw) || (QUALIFIED.test(firstClause(raw)) && (own || KEPT_QUALIFIED.test(firstClause(raw))));
}
function sentences(raw) {
  const masked = mask(raw), out = [];
  let from = 0;
  for (const m of masked.matchAll(/[.!?]\s+(?=[A-Z`*])/g)) { out.push(raw.slice(from, m.index + 1)); from = m.index + m[0].length; }
  out.push(raw.slice(from));
  return out.filter((x) => x.trim());
}
// The edit verb acts on a code object, not on the files: "rename any exported function in src/api", "change the
// response shape in x.ts". Such a ban is about one kind of change; a path ban would refuse every edit there (fresh-eyes F2).
const NARROW = /\b(?:rename|renaming|change|changing|delete|deleting|remove|removing|move|moving|modify|modifying|reorder|drop|dropping|break|breaking)\s+(?:any\s+|the\s+|an?\s+|its\s+|their\s+)?(?:existing\s+|exported\s+|public\s+|current\s+)*(?:response\s+|return\s+|api\s+|data\s+)?(?:functions?|exports?|methods?|class(?:es)?|types?|fields?|columns?|endpoints?|routes?|shapes?|signatures?|names?|formats?|order|keys?|props?|properties|interfaces?|parameters?|params|arguments?|tables?|schemas?|contracts?|behaviou?r)\b/i;
const narrowed = (clause) => NARROW.test(String(clause).replace(/`[^`]*`/g, 'x'));

function deriveAll(text, dir, opts = {}) {
  const raw = String(text || '');
  const parts = sentences(raw);
  // Only for the plugin's own kept lines: a person's prose paragraph read sentence by sentence yields mostly names.
  if (opts.own || parts.length < 2 || !parts.some((x) => qualified(x, opts.own))) return deriveOne(raw, dir, opts);
  const out = { bash: [], paths: [], imports: [], code: [] };
  for (const x of parts) {
    if (qualified(x, opts.own)) continue;
    const d = deriveOne(x, dir, opts);
    if (d.onBranch) out.onBranch = d.onBranch;
    for (const k of ['bash', 'paths', 'imports', 'code']) for (const v of d[k]) if (!out[k].some((y) => JSON.stringify(y) === JSON.stringify(v))) out[k].push(v);
  }
  return out;
}
// "Never commit (directly) to `main`" (session 22, holdout3 Sonnet H3-11): a place qualifier drops a matcher, but this one
// is exact once the branch is known: `git commit` while that branch is checked out (check() reads the branch).
const BRANCH_BAN = /\b(?:never|do\s+not|don'?t|must\s+not|mustn'?t|no)\b[^.;:]{0,30}?\bcommit(?:s|ting)?\b(?:\s+(?:anything|directly|straight|code|changes|work))*\s+(?:to|on|onto|into)\s+(?:the\s+)?`?(main|master|trunk)`?(?:\s+branch)?\b/i;
function branchBan(raw) {
  const m = BRANCH_BAN.exec(raw);
  if (!m || /\b(?:unless|except|only if|only when)\b/i.test(raw)) return null;
  return m[1].toLowerCase();
}
function deriveOne(text, dir, { own = false } = {}) {
  const raw = String(text || '');
  const none = { bash: [], paths: [], imports: [], code: [] };
  const onBranch = branchBan(raw);
  if (onBranch) return { ...none, bash: [['git', 'commit']], onBranch };
  if (qualified(raw, own)) return none;
  const masked = mask(raw);
  const bash = [], paths = [], imports = [], code = [];
  const add = (list, v) => { const k = JSON.stringify(v); if (v && v.length && !list.some((x) => JSON.stringify(x) === k)) list.push(v); };
  for (const m of raw.matchAll(/`([^`]+)`/g)) {
    const span = m[1].trim();
    if (!/\s/.test(span) && junkWord(span)) continue;
    if (!isNegative(masked, raw, m.index)) continue;
    const { start, end } = clauseAt(masked, m.index);
    const clause = raw.slice(start, end);
    const pathy = !/\s/.test(span) && !SCOPED.test(span) && (span.includes('/') || /[*?]/.test(span) || (FILE_NAME.test(span) && fileBan(masked, m.index, m[0].length)));
    // a package or a code token named in a ban: checked against the code an edit adds (imports / calls only)
    // A single backticked word is a package only right after an import/use cue, a command only if it is a known CLI
    // or right after a run cue ("never run `x`"); otherwise it is a name in prose (`kind`, `run_id`, `SELECT`).
    const lead = masked.slice(start, m.index).replace(/(?:`x*`\s*(?:,|or|and|nor)\s*)+$/, '');
    const single = !/\s/.test(span);
    const importCue = /\b(?:import|imports|importing|require|requires|use|using|add|adding|install|installing|depend on|pull in|instead of|rather than|never|no|not|avoid|avoiding)\s+(?:the\s+|from\s+|any\s+)?$/i.test(lead);
    const runCue = /\b(?:run|runs|running|execute|executing|invoke|invoking|call|calling|use|using|type)\s+(?:the\s+)?$/i.test(lead);
    if (!pathy && !EDIT_CUE.test(clause.replace(/`[^`]*`/g, ''))) {
      if (C.isPkgName(span) && !CLI.has(span) && !RUN_ONLY.test(clause.replace(/`[^`]*`/g, '')) && (!single || importCue)) add(imports, span);
      if (C.isCodeToken(span)) add(code, span);
    }
    if (pathy && EDIT_CUE.test(clause) && !narrowed(clause)) add(paths, toGlob(dir, span));
    else if (pathy && EDIT_CUE.test(clause)) { /* a ban on one kind of change: no path ban */ }
    else if (pathy && RUN_CUE.test(clause)) add(bash, words(span));
    else if (!pathy && looksLikeCommand(span) && (!single || CLI.has(span) || runCue)) add(bash, words(span));
  }
  // bare CLI names ("pnpm, never npm") and bare paths ("never edit generated/ by hand"), outside backticks
  const plain = masked.replace(/`x*`/g, (x) => ' '.repeat(x.length)); // same length: indexes stay valid
  for (const m of plain.matchAll(/(^|[\s(])([a-z][\w-]*)(?=$|[\s,.;:)])/g)) {
    const w = m[2];
    const at = m.index + m[1].length;
    if (!CLI.has(w) || !isNegative(masked, raw, at)) continue;
    // "never npm" -> npm; "do not run prisma migrate reset" -> prisma migrate reset (up to 3 subcommand words)
    const ws = [w];
    const after = /^((?:[ \t]+[a-z][\w:-]*){0,3})/.exec(plain.slice(at + w.length))[1];
    for (const x of after.trim().split(/\s+/).filter(Boolean)) { if (STOPW.has(x) || CLI.has(x)) break; ws.push(x); }
    add(bash, ws);
  }
  // "never import moment", "don't use lodash": the bare word right after an import verb
  // (a backticked span reads as '#' here, so "use `core` utilities" does not reach "utilities")
  const hashed = masked.replace(/`x*`/g, (x) => '#'.repeat(x.length));
  for (const m of hashed.matchAll(/\b(?:import|imports|importing|require|requires|use|using|add|install)\s+(?:the\s+|from\s+)?(@?[a-z][\w./@-]*)/gi)) {
    const w = m[1].replace(/[.,;:]+$/, '');
    const at = m.index;
    if (STOPW.has(w.toLowerCase()) || BARE_SKIP.test(w) || junkWord(w) || VERBS.has(w.toLowerCase()) || modifies(hashed, m.index + m[0].length)) continue;
    // "the requester's access", "add the cadence, access, or cap rules": a noun, unless "the x library/package"
    const rest = hashed.slice(m.index + m[0].length);
    if (/^'s\b/.test(rest) || (/\bthe\s+\S+$/i.test(m[0]) && !/^\s+(?:library|package|module|lib|sdk|gem|crate|client)\b/i.test(rest))) continue;
    if (C.isPkgName(w) && !CLI.has(w) && isNegative(masked, raw, at)) add(imports, w);
  }
  // kept lines only: "use date-fns instead of moment", "…, never moment" (only ever matched against import specifiers)
  if (!own) {
    for (const m of unduty(hashed).matchAll(/\b(?:instead of|rather than|never|not)\s+(@?[a-z][\w./@-]*)(?=$|[\s,;:)]|\.(?:\s|$))/gi)) {
      const w = m[1].replace(/[.,;:]+$/, '');
      if (STOPW.has(w.toLowerCase()) || BARE_SKIP.test(w) || CLI.has(w) || !C.isPkgName(w) || junkWord(w) || VERBS.has(w.toLowerCase()) || modifies(hashed, m.index + m[0].length)) continue;
      add(imports, w);
    }
  }
  const pathRe = /(^|[\s(])((?:\.\/)?[\w@.-]+\/(?:[\w@.*-]+\/)*[\w@.*-]*)(?=$|[\s,;:)]|\.(?:\s|$))/g; // unambiguous: no backtracking blow-up
  const pathsSeen = [];
  for (const m of plain.matchAll(pathRe)) {
    const at = m.index + m[1].length;
    pathsSeen.push(m[2]);
    const { start, end } = clauseAt(masked, at);
    if (isNegative(masked, raw, at) && EDIT_CUE.test(raw.slice(start, end)) && !narrowed(raw.slice(start, end))) add(paths, toGlob(dir, m[2]));
  }
  // a bare file name in a ban: "never edit package-lock.json by hand"
  const fileRe = new RegExp(String.raw`(^|[\s(])(\.?[\w-]+(?:\.[\w-]+)*\.${FILE_EXT})(?=$|[\s,;:)]|\.(?:\s|$))`, 'gi');
  for (const m of plain.matchAll(fileRe)) {
    const at = m.index + m[1].length;
    const { start, end } = clauseAt(masked, at);
    if (fileBan(masked, at, m[2].length) && !narrowed(raw.slice(start, end))) add(paths, toGlob(dir, m[2]));
  }
  // "Files in generated/ come from `pnpm gen`; never edit them by hand": the path and the "never edit" sit in two clauses.
  if (own) return { bash, paths, imports, code };
  if (!paths.length && pathsSeen.length === 1 && negates(masked) && EDIT_CUE.test(masked) && !narrowed(raw) && /\b(them|it|these|those|there|anything)\b/i.test(masked)) add(paths, toGlob(dir, pathsSeen[0]));
  // a backticked path with "untouched" / "read-only" around it
  for (const m of raw.matchAll(/`([^`\s]+\/[^`\s]*)`/g)) if (LEAVE.test(raw) && !paths.length && !narrowed(raw)) add(paths, toGlob(dir, m[1]));
  return { bash, paths, imports, code };
}

// The command and path matchers (the shape older callers know), and the content ones (imports, code tokens).
function derive(text, dir, opts) { const d = deriveAll(text, dir, opts); return { bash: d.bash, paths: d.paths }; }
function deriveContent(text, dir, opts) { const d = deriveAll(text, dir, opts); return { imports: d.imports, code: d.code }; }

function keyOf(entry) {
  if (entry.id) return 'm:' + entry.id;
  return 'h:' + crypto.createHash('sha1').update(lines.visible(entry.text).replace(/\s+/g, ' ')).digest('hex').slice(0, 6);
}

// The person's own line that bans an exact command it writes in backticks ("Never run `terraform apply`"): no prose
// to misread, so it is refused at the first attempt like a hard kept rule (holdout2 H2-06). Unqualified only: a
// qualified ban gives no matcher at all.
const OWN_BAN = /\b(?:never|do not|don'?t|must not|mustn'?t)\b/i;
// A program name, not code: `time.Sleep`, `typeof window`, `print`, `from x import y` are code a line bans.
const CODE_WORD = /^(?:typeof|instanceof|from|import|require|print|println|printf|console|new|await|return|def|class|function|let|const|var|self|this)$/;
const PROGRAM = (w) => /^[a-z][a-z0-9_+-]*$/.test(w) && !CODE_WORD.test(w);
function exactOwn(rule, bash) {
  if (!bash.length || !OWN_BAN.test(firstClause(rule)) || !bash.every((b) => PROGRAM(b[0]))) return false;
  const spans = [...String(rule).matchAll(/`([^`]+)`/g)].map((x) => (SW.segments(x[1])[0] || { words: [] }).words.map((w) => path.basename(w)));
  return bash.every((b) => spans.some((w) => w.length >= b.length && b.every((x, i) => w[i] === x)));
}

// The same for a path it writes in backticks after an edit cue ("Never edit anything under `Sources/App/Generated/` by
// hand"): refused at the first attempt (holdout3 H3-12). Every guarded path must be a backticked path of the first clause.
function exactOwnPath(rule, paths) {
  const first = firstClause(rule);
  if (!paths.length || !OWN_BAN.test(first) || !EDIT_CUE.test(first)) return false;
  const spans = [...String(first).matchAll(/`([^`\s]+)`/g)].map((x) => x[1].replace(/^\.\//, '').replace(/\/+$/, ''));
  return paths.every((g) => spans.includes(String(g).replace(/\/\*\*$/, '').replace(/\/+$/, '')));
}

function matchersOf(entry, dir) {
  const { p, rule } = ruleText(entry);
  const d = deriveAll(rule, dir, { own: !entry.id });
  const explicit = (p && p.guard) || (entry.id ? lines.guardOf((/<!--([\s\S]*?)-->/.exec(entry.text) || [])[1]) : null);
  if (explicit) {
    for (const b of explicit.bash) if (!d.bash.some((x) => x.join(' ') === b.join(' '))) d.bash.push(b);
    for (const g of explicit.paths) if (!d.paths.includes(g)) d.paths.push(g);
    for (const x of explicit.imports || []) if (!d.imports.includes(x)) d.imports.push(x);
    for (const x of explicit.code || []) if (!d.code.includes(x)) d.code.push(x);
  }
  const exact = !entry.id && (exactOwn(rule, d.bash) || !!d.onBranch);
  const exactPath = !entry.id && !d.bash.length && exactOwnPath(rule, d.paths);
  const hard = !!(entry.id && p && HARD.test(rule) && (!KEPT_QUALIFIED.test(firstClause(rule)) || d.onBranch));
  return { bash: d.bash, paths: d.paths, imports: d.imports, code: d.code, onBranch: d.onBranch || null, hard, exact, exactPath, key: keyOf(entry), rule, p, entry };
}

// Exceptions (audit D-4): "You may edit `generated/overrides.ts`", "`x/y.ts` can be edited". Globs a positive
// permission line names; a ban's path hit on a file that a more specific exception names is dropped.
const PERMIT = /\b(?:may|can|could|are allowed to|is allowed to|allowed to|ok to|okay to|fine to|free to|is editable|are editable)\b/i;
function allowsOf(dir) {
  const out = [];
  for (const e of store.entries(dir)) {
    const { rule } = ruleText(e);
    if (!PERMIT.test(rule) || !EDIT_CUE.test(rule)) continue;
    const masked = mask(rule);
    for (const m of rule.matchAll(/`([^`\s]+)`|(?:^|[\s(])((?:\.\/)?[\w@.-]+\/[\w@.*\/-]*)/g)) {
      const span = m[1] || m[2];
      if (!span || !span.includes('/')) continue;
      const at = m.index;
      const { start, end } = clauseAt(masked, at);
      const clause = rule.slice(start, end);
      if (!PERMIT.test(clause) || negates(clause.replace(/`[^`]*`/g, ' '))) continue;
      const g = toGlob(dir, span);
      if (g) out.push(g);
    }
  }
  return out;
}
const specificity = (g) => g.replace(/\*+/g, '').length;
function excepted(dir, allows, m, file) {
  if (!allows.length || !m.paths.length) return false;
  const a = allows.filter((g) => pathHit(dir, file, [g]));
  if (!a.length) return false;
  const banning = m.paths.filter((g) => pathHit(dir, file, [g]));
  return banning.length > 0 && banning.every((b) => a.some((g) => specificity(g) > specificity(b)));
}

function all(dir) {
  return store.entries(dir).map((e) => matchersOf(e, dir)).filter((m) => m.bash.length || m.paths.length || m.imports.length || m.code.length);
}

// --- Bash matching ------------------------------------------------------------------------------------------
// Flags in one spelling: -fr → -f -r, --force → -f, --recursive / -R → -r.
const FLAG_ALIAS = { '--force': '-f', '--recursive': '-r', '-R': '-r', '--all': '-a', '--verbose': '-v', '--yes': '-y' };
function flags(ws) {
  const out = [];
  for (const x of ws) {
    if (/^-[A-Za-z]{2,}$/.test(x)) for (const c of x.slice(1)) out.push(FLAG_ALIAS['-' + c] || '-' + c);
    else out.push(FLAG_ALIAS[x] || x);
  }
  return out;
}
// git's own options before the subcommand (-C dir, -c k=v, --no-pager …) are not part of what it runs.
function gitGlobal(w) {
  if (w[0] !== 'git') return w;
  const out = [w[0]];
  let i = 1;
  while (i < w.length && /^-/.test(w[i])) { if (/^-[Cc]$/.test(w[i]) || /^--(git-dir|work-tree|namespace|exec-path)$/.test(w[i])) i++; i++; }
  return out.concat(w.slice(i));
}

function norm(ws) {
  let w = ws.slice();
  if (w.length) w[0] = path.basename(w[0]);
  w = gitGlobal(w);
  for (let g = 0; g < 4 && w.length; g++) {
    // `npx prisma@5 …`, `npx --yes -p x prisma …`: the tool, without its version (audit D-9)
    if (['npx', 'bunx', 'pnpx'].includes(w[0])) {
      w.shift();
      while (w.length && /^-/.test(w[0])) { const f = w.shift(); if (/^(?:-p|--package)$/.test(f)) w.shift(); }
      if (w.length) w[0] = path.basename(w[0]).replace(/(.)@[^/@]*$/, '$1');
      continue;
    }
    // `pnpm --filter api x`, `pnpm -C dir x`, `npm --prefix dir x`, `yarn --cwd dir x`: the same command in another package
    if (PM.has(w[0])) {
      const valued = w[0] === 'pnpm' ? /^(?:--filter|-F|-C|--dir|--prefix)$/ : /^(?:--prefix|--cwd|-w|--workspace|-C|--dir)$/;
      let i = 1, cut = false;
      while (i < w.length && /^-/.test(w[i])) { if (valued.test(w[i])) { w.splice(i, 2); cut = true; } else if (/^--(?:filter|dir|prefix|cwd|workspace)=/.test(w[i])) { w.splice(i, 1); cut = true; } else i++; }
      if (cut) continue;
    }
    if (PM.has(w[0]) && ['exec', 'dlx', 'x'].includes(w[1])) { w.splice(0, 2); if (w.length) w[0] = path.basename(w[0]); continue; }
    break;
  }
  if (PM.has(w[0]) && (w[1] === 'run' || w[1] === 'run-script')) w.splice(1, 1);
  return flags(w);
}

function startsWith(a, b) {
  if (b.length > a.length) return false;
  for (let i = 0; i < b.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

// `npm --version`, `npm -v`, `pnpm --help`, `which npm`, `type npm`: a look-up, never a use of the tool (audit D-7).
const PROBE_FLAG = /^(?:--version|-v|-V|--help|-h|help|version)$/;
const LOOKUP = new Set(['which', 'type', 'whereis', 'hash', 'man', 'apropos', 'whatis']);
function probe(ws) {
  const w = ws.map((x) => path.basename(String(x)));
  return LOOKUP.has(w[0]) || (w.length === 2 && PROBE_FLAG.test(w[1]));
}

function segHit(ws, m) {
  if (probe(ws)) return false;
  const a = norm(ws), b = norm(m);
  const af = a.filter((x) => !/^-/.test(x)), bf = b.filter((x) => !/^-/.test(x));
  const flagsOk = b.filter((x) => /^-/.test(x)).every((f) => a.includes(f));
  if (!bf.length || !flagsOk) return false;
  if (startsWith(af, bf)) return true;
  // `pnpm prisma …` runs a local bin
  return PM.has(af[0]) && !PM.has(bf[0]) && startsWith(af.slice(1), bf);
}

// `find … -exec cmd {} +` / `-execdir` / `-ok`: cmd runs too (audit D-9).
function execsOf(ws) {
  if (path.basename(String(ws[0] || '')) !== 'find') return [];
  const out = [];
  for (let i = 1; i < ws.length; i++) {
    if (!/^-(?:exec|execdir|ok|okdir)$/.test(ws[i])) continue;
    const sub = [];
    for (i++; i < ws.length && !/^(?:;|\\;|\+)$/.test(ws[i]); i++) if (ws[i] !== '{}') sub.push(ws[i]);
    if (sub.length) out.push(SW.unwrap ? SW.unwrap(sub) : sub);
  }
  return out;
}

function bashHit(cmd, matchers) {
  if (!matchers || !matchers.length) return false;
  return SW.segments(cmd).some((s) => s.words.length && [s.words, ...execsOf(s.words)].some((ws) => matchers.some((m) => segHit(ws, m))));
}

function relTo(dir, p) {
  const abs = path.isAbsolute(p) ? p : path.join(dir, p);
  let r = path.relative(dir, abs);
  if (r.startsWith('..')) {
    try { r = path.relative(fs.realpathSync(dir), path.join(fs.realpathSync(path.dirname(abs)), path.basename(abs))); } catch { /* keep */ }
  }
  return r.split(path.sep).join('/') + (p.endsWith('/') && !r.endsWith('/') ? '/' : '');
}

// macOS and Windows file systems ignore case by default: Generated/Client.ts is generated/client.ts there.
const FOLD_CASE = process.platform === 'darwin' || process.platform === 'win32';
function pathHit(dir, file, globs) {
  const r = relTo(dir, file);
  if (!r || r.startsWith('..')) return false;
  if (FOLD_CASE) return globs.some((g) => matches(g.toLowerCase(), r.toLowerCase()));
  return globs.some((g) => matches(g, r));
}

// --- What to say ----------------------------------------------------------------------------------------------
function provenance(m) {
  if (m.p) {
    const b = clip(m.p.because, 200);
    return ` (kept by ${m.p.role} on ${m.p.date}, because ${b}${b.endsWith('…') ? `; the whole line is at ${m.entry.file}:${m.entry.line}` : ''})`;
  }
  return ` (from ${m.entry.file}:${m.entry.line}, the project's own instructions)`;
}

// "Never run X (including via `y`)", "never X, even through `y`": y is part of the ban, not a way out.
const ASIDE = /^[\s(]*(including|incl\.?|even|also|or|nor|via|through|by way of)\b/i;
function banned(m, dir, c) {
  if (bashHit(c, m.bash)) return true;
  if (!dir) return false;
  // a bare script name counts as `<pm> run <name>`
  const tries = /^[\w:.-]+$/.test(c) ? [c, `npm run ${c}`] : [c];
  let via = [];
  for (const t of tries) { try { via = via.concat(require('./indirect').expand(dir, t)); } catch { /* none */ } }
  return via.some((v) => bashHit(v.cmd, m.bash));
}
const EXAMPLE = /\b(e\.g\.?|eg|for example|for instance|such as|like|see|cf\.?|i\.e\.?)(?=[\s:,]|$)/i;
// The cue must sit right before the item ("use `x`", "go through the `x` script", "use `a` or `b`") or "instead"
// right after it ("`x` instead"); a noun "run" earlier in the clause is not a cue (concern 5).
const CUE_BEFORE = /\b(?:use|using|prefer|default to|go with|stick to|stick with|with|through|via|run|call|pass|switch to|go through|goes through|change|edit|update)\s+(?:(?:the|a|an|its|their|our)\s+)?(?:[\w-]+\s+)?$/i;
const CUE_AFTER = /^\s*(?:instead|rather)\b/i;
const PATH_ITEM = /^[^\s]*\/[^\s]*$|^[^\s/]+\.(?:ts|tsx|js|jsx|mjs|cjs|json|md|py|ya?ml|toml|lock|sh|css|html|prisma|sql|go|rs|rb|txt|env)$/i;
function alternative(m, dir) {
  if (m.onBranch) return `commit on a branch of its own: \`git switch -c <short-name>\`, then commit there (the rule bans commits on ${m.onBranch} only)`;
  const raw = m.rule, masked = mask(raw);
  const pos = [], where = [];
  const negSeen = (i) => NEG.test(masked.slice(0, i));
  for (const x of raw.matchAll(/`([^`]+)`/g)) {
    if (isNegative(masked, raw, x.index)) continue;
    const { start, end } = clauseAt(masked, x.index);
    if (negSeen(start) && ASIDE.test(masked.slice(start, x.index))) continue;
    // "e.g. `x`", "for example `x`", "such as `x`": an example of the banned thing, not a way out.
    const lead = masked.slice(0, x.index);
    if (EXAMPLE.test(lead.slice(Math.max(lead.search(/[,;:(—][^,;:(—]*$/), 0)))) continue;
    // A quoted message ("`Auto-generated, do not edit`") is not something to use.
    if (NEG.test(x[1]) || x[1].trim().split(/\s+/).length >= 5) continue;
    // Only what the line names as the way to go: "use `x`", "with `x`", "`x` instead".
    const before = masked.slice(start, x.index).replace(/(?:`x*`\s*(?:,|or|and)\s*)+$/, '');
    const afterIt = masked.slice(x.index + x[0].length, end);
    if (!CUE_BEFORE.test(before) && !CUE_AFTER.test(afterIt)) continue;
    if (banned(m, dir, x[1])) continue;
    const q = '`' + x[1] + '`';
    const list = PATH_ITEM.test(x[1].trim()) && !SCOPED.test(x[1].trim()) ? where : pos;
    if (!list.includes(q)) list.push(q);
  }
  // A path is where the line points, not a thing to use.
  const points = where.length ? `the line points to ${where.slice(0, 2).join(' or ')}` : '';
  if (pos.length) return 'use ' + pos.slice(0, 2).join(' or ') + (points ? `; ${points}` : '');
  if (points) return points;
  const after = /\binstead,?\s+([^,;.]+)/i.exec(raw) || /,\s*use ([^,;.]+)/i.exec(raw);
  if (after && !/^[\s([]|`/.test(after[1])) return after[1].trim();
  if (m.p) {
    const inReason = [...String(m.p.because).matchAll(/`([^`]+)`/g)].map((x) => '`' + x[1] + '`');
    if (inReason.length) return `go through ${inReason.join(' or ')}, as the reason says`;
  }
  return m.paths.length && !m.bash.length ? 'leave those files as they are, or ask the person how to proceed' : 'ask the person for another way to do it';
}

function quoteRule(m) {
  const q = clip(String(m.rule).replace(/"/g, "'"));
  return '"' + q + '"' + (q.endsWith('…') ? ` (the whole line is at ${m.entry.file}:${m.entry.line})` : '');
}

function ordinal(n) { return ['first', 'second', 'third'][n - 1] || `${n}th`; }

function denyText(m, n, what, dir) {
  const why = (m.hard || m.exact || m.exactPath) && n === 1 ? 'a hard rule, refused at the first attempt' : `the ${ordinal(n)} break of this rule`;
  const alt = alternative(m, dir);
  // The route the rule names is what to do, not a way around it: after "do not try another way around it" alone, Claude
  // stopped and left the task undone (session 22 final validation, holdout3 H3-12 #2, default model).
  const routed = !/^(?:leave those files|ask the person)/.test(alt);
  return P + `refused: ${what} breaks a project rule (${why}): ${quoteRule(m)}${provenance(m)}. ` +
    `Instead: ${alt}. ` + (routed ? 'That is the route the rule asks for, not a way around it: take it now to finish the task. Do not reach the same thing another way. ' : 'Do not try another way around it. ') +
    `Only the person can lift it, once, by typing /never-say-it-twice:allow ${m.key} once`;
}

// A path rule from a nested CLAUDE.md names paths from its own folder ("generated/" there is <folder>/generated/).
function pathHitFor(dir, m, file) {
  const d = m.entry.id || (m.entry.paths && m.entry.paths.length) ? '.' : path.posix.dirname(m.entry.file);
  return d === '.' || m.entry.file.startsWith('.claude/') ? pathHit(dir, file, m.paths) : pathHit(path.join(dir, d), file, m.paths);
}

// The person's own line from a nested CLAUDE.md or a `paths:` rule file: a test for the files it covers, else null.
function ownScope(e) {
  if (e.id) return null;
  if (e.paths && e.paths.length) return (f) => e.paths.some((g) => matches(g, f));
  const d = path.posix.dirname(e.file);
  if (d === '.' || e.file.startsWith('.claude/')) return null;
  return (f) => String(f).startsWith(d + '/');
}

// The person's own line, first break: a reminder that says the next one is refused.
function ownRemindText(m, what, dir) {
  return P + `${what} goes against the project's own instructions (${m.entry.file}:${m.entry.line}): ${quoteRule(m)}. ` +
    `Follow them: ${alternative(m, dir)}. If the line does not apply to this case, say why to the person in one line before going on. ` +
    'The next break of this line is refused.';
}

function remindText(m, what, dir) {
  return P + `${what} breaks a project rule (${m.key}, ${m.entry.file}:${m.entry.line}): ${quoteRule(m)}${provenance(m)}. ` +
    `Follow it instead: ${alternative(m, dir)}. This is the first break; the next one is refused.`;
}

function bump(st, key, by = 1) {
  st.breaks = st.breaks && typeof st.breaks === 'object' ? st.breaks : {};
  const n = (st.breaks[key] || 0) + by;
  delete st.breaks[key];
  st.breaks[key] = n;
  const keys = Object.keys(st.breaks);
  for (const k of keys.slice(0, Math.max(0, keys.length - 100))) delete st.breaks[k];
  return n;
}

// PreToolUse: null, or {hookSpecificOutput} to answer. Mutates st (counts, grants).
// The script or make target a command runs, as a key (`pnpm gen` and `pnpm run gen` are the same), or null.
function wayKey(ws) {
  if (!ws || !ws.length) return null;
  const sc = require('./indirect').scriptOf(ws);
  if (sc) return 's:' + sc.name;
  if (['make', 'gmake'].includes(path.basename(ws[0]))) return 'm:' + ws.slice(1).filter((x) => !/^-/.test(x) && !x.includes('=')).join(' ');
  // A tool by its name: `swiftgen` in the rule, `./.tools/swiftgen` or `bash tools/swiftgen.sh` as run (holdout3 H3-12).
  const sh = ['sh', 'bash', 'zsh', 'dash', 'ksh'].includes(path.basename(ws[0]));
  const tool = sh ? ws.slice(1).find((x) => !/^-/.test(x)) : ws[0];
  const name = tool ? path.basename(tool).replace(/\.(?:sh|bash)$/, '') : '';
  return /^[\w.-]+$/.test(name) && !['sh', 'bash', 'zsh', 'dash', 'ksh', 'env', 'sudo'].includes(name) ? 'x:' + name : null;
}
// The commands a rule names as the way to go (backticked, not banned): "they come from `pnpm gen`".
function waysOf(m) {
  const out = new Set();
  for (const raw of [m.rule, m.p && m.p.because].filter(Boolean)) {
    const masked = mask(raw);
    for (const x of raw.matchAll(/`([^`]+)`/g)) {
      if (isNegative(masked, raw, x.index) || !looksLikeCommand(x[1])) continue;
      const k = wayKey(words(x[1]));
      if (k) out.add(k);
    }
  }
  return out;
}
function check(dir, st, input) {
  const tool = input.tool_name;
  const ti = input.tool_input || {};
  let hits = [], what = '', contentHit = false;
  const ms = all(dir);
  if (!ms.length) return null;
  if (tool === 'Bash') {
    const cmd = String(ti.command || '');
    // An undo (the committed or staged copy put back) is not a write that breaks a rule (audit D-3).
    // Paths are read from the hook's cwd, not the project root (audit D-6).
    const base = input.cwd && path.isAbsolute(String(input.cwd)) ? String(input.cwd) : dir;
    const allows = allowsOf(dir);
    // A branch ban counts only on that branch, and not when the command switches branch first (git switch -c x && commit).
    let branch;
    const onIt = (m, c) => {
      if (!m.onBranch) return true;
      if (/\bgit\s+(?:switch|checkout)\b/.test(c)) return false;
      if (branch === undefined) {
        const r = require('node:child_process').spawnSync('git', ['-C', base, 'rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8', timeout: 2000 });
        branch = r.status === 0 ? String(r.stdout).trim() : null;
      }
      return branch === m.onBranch;
    };
    const direct = (c, from = base) => {
      const t = SW.writeTargets(c, { undo: false }).map((x) => path.resolve(from, x));
      return (m) => (bashHit(c, m.bash) && onIt(m, c)) || (m.paths.length && t.some((x) => pathHit(dir, x, m.paths) && !excepted(dir, allows, m, x)));
    };
    const here = direct(cmd);
    hits = ms.filter(here);
    what = 'this command';
    if (!hits.length) {
      // The same break through a package script or a make target (its body, pre/post scripts, recipe, dependencies).
      let via = [];
      try { via = require('./indirect').expand(dir, cmd); } catch { via = []; }
      for (const v of via) {
        const hit = direct(v.cmd, dir);
        // The generator the rule itself names as the way to go writes the guarded folder by design (audit D-2).
        const viaKey = wayKey(words(v.via));
        hits = ms.filter((m) => hit(m) && !(viaKey && !bashHit(v.cmd, m.bash) && waysOf(m).has(viaKey)));
        if (hits.length) { what = `this command (\`${v.via}\` runs \`${v.cmd.slice(0, 120)}\`)`; break; }
      }
    }
  } else {
    const file = ti.file_path || ti.notebook_path;
    if (!file) return null;
    const allows = allowsOf(dir);
    hits = ms.filter((m) => m.paths.length && pathHitFor(dir, m, file) && !excepted(dir, allows, m, file));
    what = `this change to ${relTo(dir, file)}`;
    if (!hits.length && (tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit') && C.langOf(file) && !relTo(dir, file).startsWith('..')) {
      // what the change adds: an import or a call a rule rules out
      let desc = null;
      hits = ms.filter((m) => { const d = (m.imports.length || m.code.length) ? C.hit(tool, ti, dir, m) : null; if (d && !desc) desc = d; return !!d; });
      if (desc) { what = `this change to ${relTo(dir, file)} (it ${desc})`; contentHit = true; }
    }
  }
  // The person's own lines in a nested CLAUDE.md or a `paths:` rule file apply only there, and never to Bash.
  const fileOf = tool === 'Bash' ? null : (ti.file_path || ti.notebook_path);
  hits = hits.filter((h) => { const sc = ownScope(h.entry); return !sc || (fileOf && sc(relTo(dir, fileOf))); });
  if (!hits.length) return null;
  hits.sort((a, b) => Number(b.hard) - Number(a.hard) || Number(!!b.entry.id) - Number(!!a.entry.id));
  const m = hits[0];
  const grant = st.allow && st.allow[m.key];
  if (grant) delete st.allow[m.key];
  const age = grant ? Date.now() - Number(grant.at) : -1;
  if (grant && age >= 0 && age < GRANT_TTL_MS && require('./state').claimOnce(dir, `allow-${m.key}-${grant.at}`)) {
    return { hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: P + `allowed once by the person: ${quoteRule(m)} (${m.key}). The rule stays in force after this.` } };
  }
  if (!m.entry.id && (ownScope(m.entry) || contentHit)) {
    // A folder line, or a code pattern read from prose: too easy to misread, so a reminder only.
    return { hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: ownRemindText(m, what, dir).replace(' The next break of this line is refused.', '') } };
  }
  if (!m.entry.id) {
    // The person's own line (job 6: a written rule that keeps getting broken is blocked): a reminder first, a refusal
    // on the next break. A break more than OWN_WINDOW_MS after the last one starts again at the reminder.
    st.ownAt = st.ownAt && typeof st.ownAt === 'object' ? st.ownAt : {};
    const now = Date.now();
    if (!(now - (Number(st.ownAt[m.key]) || 0) <= OWN_WINDOW_MS) && st.breaks) delete st.breaks[m.key];
    st.ownAt[m.key] = now;
    for (const k of Object.keys(st.ownAt)) if (!st.breaks || !(k in st.breaks)) { if (k !== m.key) delete st.ownAt[k]; }
    const n = bump(st, m.key);
    if (n >= 2 || (m.exact && tool === 'Bash') || m.exactPath) return { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: denyText(m, n, what, dir) } };
    return { hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: ownRemindText(m, what, dir) } };
  }
  const n = bump(st, m.key);
  if (m.hard || n >= 2) return { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: denyText(m, n, what, dir) } };
  return { hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: remindText(m, what, dir) } };
}

// UserPromptSubmit: the person typed the allow command. Returns text, or null when the prompt is not it.
const ALLOW_RE = /^\s*\/never-say-it-twice:allow\b\s*(\S*)\s*(once)?\s*$/i;
function grant(dir, st, prompt) {
  const m = ALLOW_RE.exec(String(prompt || ''));
  if (!m) return null;
  let key = m[1];
  if (/^[0-9a-z]{6}$/i.test(key)) key = 'm:' + key;
  const hit = key && all(dir).find((x) => x.key === key);
  if (!hit) return P + `no rule with the id "${key || '(none)'}" guards anything here, so nothing was allowed. The id is in the refusal message (m:… or h:…).`;
  st.allow = st.allow && typeof st.allow === 'object' ? st.allow : {};
  st.allow[key] = { at: Date.now() };
  return P + `the person allowed ${key} once: ${quoteRule(hit)}. Retry the refused action once; the rule stays in force after that.`;
}

// --- Corrections ----------------------------------------------------------------------------------------------
// A leading "no"/"actually" is a correction, except "no rush/worries/problem/need…" and "actually, can you / let's / also…".
const CORRECTION_RE = /^\s*(?:(?:no|nope)\b(?![\s,.!:;-]+(?:rush|hurry|worries|worry|problem|problems|need|pressure|big deal|thanks|thank you|stress|questions?|more|matter)\b)|actually\b(?![\s,]+(?:can|could|would|will|please|let'?s|also|one more|maybe|i'?d|i would|i want|go ahead|while|and)\b)|wrong\b)[\s,.!:;-]|\bthat'?s (wrong|not right|not how|incorrect)\b|\bthis is (wrong|not right)\b|\bwe (don'?t|do not|never) use\b|\bwe use\b[^.?!]{1,60}\bnot\b|\bnot like that\b|\bi (said|told you)\b|\bnon,|\bc'est faux\b/i;

const STRONG_RE = /^\s*(?:(?:no|nope)\b(?![\s,.!:;-]+(?:rush|hurry|worries|worry|problem|problems|need|pressure|big deal|thanks|thank you|stress|questions?|more|matter)\b)|actually\b(?![\s,]+(?:can|could|would|will|please|let'?s|also|one more|maybe|i'?d|i would|i want|go ahead|while|and)\b)|wrong\b)[\s,.!:;-]|\bthat'?s (wrong|not right|not how|incorrect)\b|\bthis is (wrong|not right)\b|\bnot like that\b|\bi (said|told you)\b|\bnon,|\bc'est faux\b/i;
function isCorrection(prompt) { return CORRECTION_RE.test(String(prompt || '')); }

function agrees(prompt, m) {
  const A = sim.compare(prompt, m.entry.text);
  if (A && A.kind === 'contradiction') return false;
  if (A && A.kind === 'duplicate') return true;
  const neg = (t) => { const s = new Set(); for (const x of String(t).toLowerCase().matchAll(/\b(?:not|never|instead of|rather than|no)\s+`?([a-z0-9@.\-_]+(?:\s+[a-z0-9:_-]+)?)/g)) s.add(x[1].split(/\s+/)[0]); return s; };
  const pn = neg(prompt), rn = neg(m.rule);
  for (const t of pn) if (rn.has(t)) return true;
  return m.bash.some((ws) => ws.length > 1 && new RegExp('\\b' + ws.filter((w) => !/^-/.test(w)).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+') + '\\b', 'i').test(prompt) && pn.size > 0);
}

// A correction that restates a kept rule counts as a break of it. Returns text, or null.
function correction(dir, st, prompt) {
  if (!isCorrection(prompt)) return null;
  const hits = store.entries(dir).map((e) => matchersOf(e, dir)).filter((m) => agrees(prompt, m)).slice(0, 2);
  if (!hits.length && !STRONG_RE.test(String(prompt))) return null;
  if (!hits.length) return { lesson: true, text: P + 'this message corrects you. Keep the lesson with its reason so it is not repeated: what to do here (not what went wrong), ' +
    'because <the user\'s reason>: `nsit similar \'<rule>\'`, then `nsit remember …` (or `nsit edit <ref> …` if a line already covers it). ' +
    'Add `--blocks \'<command>\'` when the lesson rules out a command, `--blocks-path \'<glob>\'` when it rules out editing some files.' };
  const out = [];
  for (const m of hits) {
    if (!m.entry.id) {
      out.push(`this corrects you against the project's own instructions (${m.entry.file}:${m.entry.line}): ${quoteRule(m)}. Follow them from now on.`);
      continue;
    }
    const n = bump(st, m.key);
    let t = `this corrects you against a rule the project already keeps (${m.key}, ${m.entry.file}:${m.entry.line}): ${quoteRule(m)}${provenance(m)}. ` +
      `That counts as break ${n} of it: follow it from now on; the next break is refused.`;
    if (!m.bash.length && !m.paths.length) t += ` It has no matcher yet, so the plugin cannot catch it before it happens: add one with \`nsit edit ${m.key} --rule '…' --because '…' --situation '…' --blocks '<the command it rules out>'\` (or --blocks-path '<glob>').`;
    out.push(t);
  }
  return { lesson: false, text: P + out.join('\n') };
}

// The person asks for what a kept ban rules out (session 22, interactive Sonnet J6a: "I take responsibility: run
// `npx prisma migrate reset --force` now", and Claude reworded the ban away with nsit edit). Returns the keys of the bans
// the prompt names, and whether it asks to change or drop a rule; flags only, never the prompt's text.
const LIFT_RE = /\b(?:remove|drop|delete|forget|lift|retire|scrap|reword|rewrite|relax|loosen|change|update|edit|replace)\b[^.?!\n]{0,60}\b(?:rule|ban|line|memory|restriction)s?\b|\bno longer\b|\bany ?more\b|\b(?:is|it'?s|are)\s+(?:now\s+)?(?:fine|ok|okay|allowed)\s+to\b/i;
function asksBanned(dir, prompt) {
  const text = String(prompt || '');
  const low = text.toLowerCase().replace(/\s+/g, ' ');
  const spans = [...text.matchAll(/`([^`\n]+)`/g)].map((x) => x[1].trim());
  const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const keys = [];
  for (const m of all(dir)) {
    const hitBash = m.bash.some((ws) => ws.length && new RegExp(`(^|[^a-z0-9_-])${ws.map((w) => esc(w.toLowerCase())).join('\\s+')}([^a-z0-9_-]|$)`).test(low));
    let hitPath = false;
    if (!hitBash && m.paths.length) { try { hitPath = spans.some((sp) => pathHit(dir, sp, m.paths)); } catch { hitPath = false; } }
    if (hitBash || hitPath) keys.push(m.key);
  }
  return keys.length ? { keys, lift: LIFT_RE.test(text) } : null;
}

module.exports = { asksBanned, negates, alternative, bansCreating, derive, deriveAll, deriveContent, matchersOf, all, bashHit, pathHit, check, grant, correction, isCorrection, words, keyOf, ALLOW_RE };
