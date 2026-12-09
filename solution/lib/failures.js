'use strict';
// Learning from failure (J4). A failing command is reduced to its family ("npm test") and a fixed error class
// ("wrong package manager"); nothing else is kept: no arguments, no output, no paths. When a later command for the
// same job works with another form, Claude is asked to keep the lesson, with a matcher on the failing form.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const SW = require('./shellwrites');
const state = require('./state');
const { findSecrets } = require('./secrets');
const { P, lessonScope } = require('./text');

const SKIP = new Set(['cd', 'pushd', 'popd', 'export', 'set', 'source', '.', 'true', ':', 'echo', 'printf', 'unset', 'local']);
const SUBCMD = new Set(['npm', 'pnpm', 'yarn', 'bun', 'git', 'cargo', 'go', 'docker', 'kubectl', 'make', 'prisma', 'pip', 'pip3', 'poetry',
  'uv', 'deno', 'dotnet', 'gradle', 'mvn', 'mvnw', 'gradlew', 'bundle', 'rake', 'rails', 'composer', 'terraform', 'gh', 'brew', 'helm', 'mix', 'swift', 'flutter']);
const PM = new Set(['npm', 'pnpm', 'yarn', 'bun']);
const X = new Set(['npx', 'bunx', 'pnpx']);
const TEST_TOOLS = new Set(['jest', 'vitest', 'mocha', 'ava', 'tap', 'pytest', 'rspec', 'phpunit', 'karma', 'playwright', 'cypress', 'unittest', 'nose2']);
// Tool runners: `poetry run pytest` is a pytest run, not a poetry one.
const WRAP = { poetry: 'run', uv: 'run', pipenv: 'run', pdm: 'run', hatch: 'run', rye: 'run', bundle: 'exec' };
const RUNNERS = new Set([...PM, ...X, ...TEST_TOOLS, 'make', 'node', 'python', 'python3', 'cargo', 'go', 'tsc', 'eslint', 'deno', 'dotnet', 'gradle', 'mvn', 'mvnw', 'gradlew']);

// Fixed classes: what is kept about an error. Ordered, first match wins.
const RULES = [
  ['wrong package manager', /this project uses (pnpm|yarn|bun|npm)|use (pnpm|yarn|bun) instead|only allows? (pnpm|yarn|bun)|npm is not supported|ERR_PNPM_BAD_PM|(?:error|ERR)[^\n]*packageManager|packageManager[^\n]*(?:mismatch|expected|does not match)|Usage Error: This project is configured to use/i],
  ['missing script', /missing script|ERR_PNPM_NO_SCRIPT|no such script|Command "[^"]*" not found|Unknown (command|script)|No rule to make target/i],
  ['command not found', /command not found|not found: |ENOENT[^\n]*spawn|is not recognized as an internal|No such file or directory/i],
  ['missing dependency', /Cannot find module|Module not found|ERR_MODULE_NOT_FOUND|No module named|ModuleNotFoundError|Cannot find package|could not resolve dependency/i],
  ['type error', /error TS\d+|Type error:|mypy: error|error\[E\d+\]/i],
  ['syntax error', /SyntaxError|Parse error|unexpected token/i],
  ['build error', /\[build failed\]|^\S+\.go:\d+:\d+: |\bundefined: \S|cannot find symbol|could not compile|[Cc]ompilation (?:failed|error)|unresolved reference|uninitialized constant/m],
  ['test failure', /\b[1-9]\d* (failing|failed)\b|# fail [1-9]|^\s*FAIL\b|AssertionError|Tests?:\s+\d+ failed|✖ failing tests/im],
  ['network', /ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|getaddrinfo|Could not resolve host|network is unreachable/i],
  ['permission denied', /EACCES|EPERM|Permission denied|Operation not permitted/i],
  ['auth', /\b(401|403)\b|Unauthorized|Forbidden|authentication (failed|required)/i],
  ['lint error', /\b\d+ (problems?|errors?) \(\d+ errors?|eslint/i],
];
const CLASSES = RULES.map((r) => r[0]).concat(['failed']);
// Classes that say the *form* of the command is wrong for this project (worth a lesson when another form works),
// as opposed to the code being wrong (a failing test is fixed in the code, not by another command).
const FORM = new Set(['wrong package manager', 'missing script', 'command not found', 'missing dependency', 'permission denied', 'failed']);

const MARKERS = /^FAILED \((?:errors|failures)=\d+|\[build failed\]|could not compile|cannot find symbol|BUILD FAILURE|BUILD FAILED|FAILURE: Build failed|^\[ERROR\]|npm ERR!|ELIFECYCLE|ERR_PNPM_|command not found|^Error:|^\s*FAIL\b|# fail [1-9]|\b[1-9]\d* (failing|failed)\b|Traceback \(most recent call last\)|error TS\d+/m;

function base(w) { return path.basename(String(w || '')); }
const WORD = /^[a-z][\w:.+-]{0,30}$/i;

// Reading commands chained before the real one ("cat package.json; ls; npm test | tail") don't name the job.
const LOOK = new Set(['cat', 'ls', 'head', 'tail', 'grep', 'rg', 'wc', 'which', 'find', 'pwd', 'tree', 'less', 'more', 'sort', 'uniq', 'jq', 'date', 'env', 'type', 'file', 'stat', 'awk', 'cut', 'tr', 'sleep', 'clear']);
function segPurpose(seg) { return purpose(seg.words.map((w) => (/[\s'"]/.test(w) ? `'${w.replace(/'/g, '')}'` : w)).join(' ')); }
function mainSegment(cmd) {
  const segs = SW.segments(cmd).filter((s) => s.words.length && !SKIP.has(base(s.words[0])));
  return segs.find((s) => segPurpose(s)) || segs.find((s) => RUNNERS.has(base(s.words[0]))) || segs.find((s) => !LOOK.has(base(s.words[0]))) || segs[0];
}

// dir: the project, so a value from its env files never becomes a family (audit C-3).
// Never a failure family (fresh-eyes F6): the plugin's own command (a refusal is guidance, and a lesson would block it)
// and read-only look-ups (a missing file in `cat` says nothing about how to run things here).
const LOOKUP = new Set(['nsit', 'cat', 'ls', 'grep', 'egrep', 'rg', 'ag', 'find', 'fd', 'head', 'tail', 'less', 'more', 'wc', 'echo', 'printf',
  'test', '[', 'which', 'type', 'whereis', 'file', 'stat', 'du', 'df', 'pwd', 'true', 'false', 'sleep', 'tree', 'diff', 'cmp', 'jq', 'realpath', 'readlink']);
const GIT_READ = new Set(['status', 'log', 'show', 'diff', 'ls-files', 'ls-tree', 'rev-parse', 'grep', 'blame', 'cat-file', 'describe', 'shortlog', 'reflog', 'branch', 'tag', 'remote', 'config']);
// Maven and Gradle (and their wrappers): the goal or task, skipping flags and the values some flags take
// (`./mvnw -pl '!integration-tests' test` is a `test` run). Holdout2 H2-03.
const JVM = new Set(['mvn', 'mvnw', 'gradle', 'gradlew']);
const JVM_VALUE = new Set(['-pl', '--projects', '-f', '--file', '-s', '--settings', '-gs', '--global-settings', '-rf', '--resume-from',
  '-T', '--threads', '-P', '--activate-profiles', '-D', '-x', '--exclude-task', '-p', '--project-dir', '-b', '--build-file', '-c', '--settings-file', '-g', '--gradle-user-home']);
function jvmArgs(w) {
  const out = [];
  for (let i = 1; i < w.length; i++) { if (JVM_VALUE.has(w[i])) { i++; continue; } if (!/^-/.test(w[i])) out.push(w[i]); }
  return out;
}
function jvmPurpose(goal) {
  const g = String(goal || '').replace(/^:/, '').toLowerCase();
  if (/^(test|check|integrationtest|verify)$/.test(g)) return 'test';
  if (/^(package|install|compile|build|assemble|jar)$/.test(g)) return 'build';
  return scriptPurpose(g);
}

function family(cmd, dir) {
  const seg = mainSegment(cmd);
  if (!seg) return null;
  const w = seg.words;
  const prog = base(w[0]);
  if (!WORD.test(prog) && prog !== '[') return null;
  if (LOOKUP.has(prog)) return null;
  const args = JVM.has(prog) ? jvmArgs(w) : w.slice(1).filter((a) => !/^-/.test(a));
  if (prog === 'git' && GIT_READ.has(args[0])) return null;
  let fam = prog;
  if (WRAP[prog] && args[0] === WRAP[prog] && args[1] && WORD.test(base(args[1]))) return checked(dir, `${prog} ${args[0]} ${base(args[1])}`);
  if ((prog === 'python' || prog === 'python3') && w[1] === '-m' && w[2] && WORD.test(w[2])) return checked(dir, `${prog} -m ${w[2]}`);
  if (X.has(prog)) { if (args[0] && WORD.test(base(args[0]))) fam = `${prog} ${base(args[0])}`; } else if (SUBCMD.has(prog) && args[0] && WORD.test(args[0])) {
    fam = `${prog} ${args[0]}`;
    if (PM.has(prog) && (args[0] === 'run' || args[0] === 'run-script') && args[1] && WORD.test(args[1])) fam += ` ${args[1]}`;
  }
  return checked(dir, fam);
}
// Variables set in front of the main command (`A=1 cmd`, `env A=1 cmd`, an earlier `export A=1`): [[name, value]].
const ASSIGN = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/s;
function envOf(cmd) {
  const main = mainSegment(cmd);
  if (!main) return [];
  const want = JSON.stringify(main.words);
  const exported = [];
  let raw = [];
  let found = null;
  const flush = () => {
    if (!raw.length || found) { raw = []; return; }
    const w = raw;
    raw = [];
    if (w[0] === 'export') { for (const x of w.slice(1)) { const m = ASSIGN.exec(x); if (m) exported.push([m[1], m[2]]); } return; }
    const own = [];
    for (let i = 0; i < w.length; i++) {
      const m = ASSIGN.exec(w[i]);
      if (m) { own.push([m[1], m[2]]); continue; }
      if (w[i] === 'env') { while (i + 1 < w.length && /^-/.test(w[i + 1])) i++; continue; }
      break;
    }
    if (JSON.stringify(SW.unwrap(w)) === want) found = [...exported, ...own];
  };
  for (const t of SW.tokenize(cmd)) { if (t.op) flush(); else if (!t.redir) raw.push(t.w); }
  flush();
  const seen = new Map();
  for (const [n, v] of found || []) seen.set(n, v);
  return [...seen];
}
function cmdKey(cmd) {
  const m = mainSegment(cmd);
  return m ? crypto.createHash('sha1').update(JSON.stringify(m.words)).digest('hex').slice(0, 10) : null;
}
// The main command's words as short hashes: enough to tell "the same command with more arguments", never the words.
function wordHashes(cmd) {
  const m = mainSegment(cmd);
  return m ? m.words.map((x) => crypto.createHash('sha1').update(x).digest('hex').slice(0, 8)) : [];
}
const SECRET_NAME = /pass|pwd|secret|token|key|cred|auth|cookie|session/i;

function checked(dir, fam) { return findSecrets(fam, { projectDir: dir }).length ? null : fam; }

function canon(fam) {
  return String(fam || '').replace(/^(npm|pnpm|yarn|bun) (run|run-script) /, '$1 ');
}

function scriptPurpose(name) {
  const n = String(name || '').toLowerCase();
  if (/^(test|t|tests|spec)\b/.test(n)) return 'test';
  if (/^(build|compile|bundle)\b/.test(n)) return 'build';
  if (/^(lint|eslint)\b/.test(n)) return 'lint';
  if (/^(typecheck|type-check|types|tsc|check-types)\b/.test(n)) return 'typecheck';
  if (/^(format|fmt|prettier)\b/.test(n)) return 'format';
  if (/^(install|i|ci|add)$/.test(n)) return 'install';
  if (/^(dev|start|serve)\b/.test(n)) return 'run';
  if (/^(gen|generate|codegen)\b/.test(n)) return 'generate';
  return null;
}

function toolPurpose(prog, args) {
  if (TEST_TOOLS.has(prog)) return 'test';
  if (prog === 'tsc') return 'typecheck';
  if (prog === 'eslint' || prog === 'biome' || prog === 'oxlint') return 'lint';
  if (prog === 'prettier') return 'format';
  return null;
}

function purpose(cmd) {
  for (const seg of SW.segments(cmd)) {
    let w = seg.words.slice();
    if (!w.length || SKIP.has(base(w[0]))) continue;
    let prog = base(w[0]);
    if (X.has(prog)) { w = w.slice(1).filter((a, i) => i > 0 || !/^-/.test(a)); prog = base(w[0]); }
    if (PM.has(prog) && ['exec', 'dlx', 'x'].includes(w[1])) { w = w.slice(2); prog = base(w[0]); }
    if (WRAP[prog] && w[1] === WRAP[prog] && w.length > 2) { w = w.slice(2); prog = base(w[0]); }
    const args = w.slice(1).filter((a) => !/^-/.test(a));
    let p = null;
    if (PM.has(prog)) p = scriptPurpose(args[0] === 'run' || args[0] === 'run-script' ? args[1] : args[0]);
    else if (prog === 'node' && w.includes('--test')) p = 'test';
    else if ((prog === 'python' || prog === 'python3') && w[1] === '-m') p = toolPurpose(w[2]);
    else if (JVM.has(prog)) p = jvmPurpose(jvmArgs(w)[0]);
    else if (['go', 'cargo', 'dotnet', 'deno', 'make', 'mix', 'swift', 'flutter', 'rake', 'just', 'tox', 'nox'].includes(prog)) p = scriptPurpose(args[0] || (prog === 'tox' || prog === 'nox' ? 'test' : ''));
    else p = toolPurpose(prog, args);
    if (p) return p;
  }
  return null;
}

function errorClass(text) {
  const s = String(text || '');
  for (const [cls, re] of RULES) if (re.test(s)) return cls;
  const m = /^Exit code (\d+)/.exec(s);
  return m ? `exit ${m[1]}` : 'failed';
}

// A command that exited 0 (a pipe) but whose output shows a failure: its class, or null.
function outputFailure(cmd, resp) {
  const seg = mainSegment(cmd);
  if (!seg || !(RUNNERS.has(base(seg.words[0])) || purpose(cmd))) return null;
  const r = resp && typeof resp === 'object' ? resp : {};
  const text = `${r.stdout || ''}\n${r.stderr || ''}`;
  if (!MARKERS.test(text)) return null;
  const cls = errorClass(text);
  return /^exit /.test(cls) ? 'failed' : cls;
}

// --- journal (private): family + class only, capped and rotated ---------------------------------------------
const JOURNAL_MAX = 200;
function journal(dir, st, row) {
  try {
    const d = path.dirname(state.fileFor(dir));
    fs.mkdirSync(d, { recursive: true });
    const f = path.join(d, 'journal.jsonl');
    if (typeof st.jn !== 'number') {
      try { st.jn = fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).length; } catch { st.jn = 0; }
    }
    if (st.jn >= JOURNAL_MAX) {
      try { fs.renameSync(f, path.join(d, 'journal.1.jsonl')); } catch { /* none yet */ }
      st.jn = 0;
    }
    fs.appendFileSync(f, JSON.stringify(row) + '\n');
    st.jn++;
  } catch { /* the journal is a cache */ }
}

function sid(session) {
  return crypto.createHash('sha1').update(String(session || 'none')).digest('hex').slice(0, 8);
}

function guarded(dir, fam) {
  try {
    const G = require('./guard');
    return G.all(dir).some((m) => G.bashHit(fam, m.bash));
  } catch { return false; }
}

function sq(s) { return String(s).replace(/'/g, ''); }

// A failure: journal it, remember it for pairing, and propose a CLAUDE.md line when the same family failed in 2 sessions.
// The shell's own `cd` failed (`cd: no such file or directory: stock`, `cd: stock: No such file or directory`): the
// command after it never ran, so this says nothing about how to run it (Haiku re-run, 27x3 Py #3).
const CD_FAILED = /(?:^|\n)[^\n]*\bcd(?::\d+)?: (?:no such file or directory|not a directory|[^\n]*: (?:No such file or directory|Not a directory))/i;
function noteFailure(dir, st, { command, error, cls: known, session }) {
  try { notePrepTry(dir, st, command, Date.now()); } catch { /* a hint for pairing only */ }
  if (CD_FAILED.test(String(error || '')) && SW.segments(command).some((g) => g.words[0] === 'cd')) return null;
  const fam = family(command, dir);
  if (!fam) return null;
  const pur = purpose(command);
  const cls = known || errorClass(error);
  const s = sid(session);
  const now = Date.now();
  journal(dir, st, { at: new Date(now).toISOString(), family: fam, purpose: pur, class: cls, session: s });
  st.fails = (Array.isArray(st.fails) ? st.fails : []).filter((f) => now - f.at < 2 * 60 * 60 * 1000).slice(-9);
  st.fails.push({ fam, pur, cls, at: now, s, key: cmdKey(command), env: envOf(command).map((e) => e[0]), wh: wordHashes(command) });
  st.famSessions = st.famSessions && typeof st.famSessions === 'object' ? st.famSessions : {};
  const seen = new Set(st.famSessions[fam] || []);
  seen.add(s);
  delete st.famSessions[fam];
  st.famSessions[fam] = [...seen].slice(-5);
  const keys = Object.keys(st.famSessions);
  for (const k of keys.slice(0, Math.max(0, keys.length - 30))) delete st.famSessions[k];
  st.proposed = Array.isArray(st.proposed) ? st.proposed : [];
  if (seen.size >= 2 && !st.proposed.includes(fam) && !guarded(dir, fam)) {
    st.proposed.push(fam);
    st.proposed = st.proposed.slice(-30);
    return P + `\`${fam}\` has now failed in ${seen.size} sessions (${cls}). If it fails for a lasting reason in this project, keep one line in CLAUDE.md ` +
      `so nobody tries it again: say what to do instead and why, with a matcher on the failing form: nsit remember --rule '<what to do instead of ${sq(fam)}>' ` +
      `--because '<why it fails here>' --situation '<what you were doing>' --role 'Claude, after a failed command' --blocks '${sq(fam)}'. If it is a one-off, ignore this.`;
  }
  return null;
}

// A lesson Claude was asked for and did not keep (stop.js): not asked for again.
function declined(st, key) { return Array.isArray(st.declined) && st.declined.includes(key); }

// Writes into the project only: a temp copy (`cp x $d/`, `> /tmp/x`, `> /dev/null`) is not a fix in the code
// (holdout3 re-run, H3-07 #2). A target behind a variable is taken as outside: its value is unknown here.
function projectWrites(dir, command) {
  const root = path.resolve(dir);
  return SW.writeTargets(command).some((t) => {
    const x = String(t || '');
    if (!x || x.startsWith('$') || x.startsWith('~') || /^\/dev\//.test(x)) return false;
    const abs = path.resolve(root, x);
    return abs === root || abs.startsWith(root + path.sep);
  });
}

// A success: if the same job failed with another form a moment ago, ask for the lesson (once per failure).
// The folder a command ran in, relative to the project, when it is not the root: the shell's folder (`cwd` of the hook,
// which follows an earlier `cd`) or a leading `cd <folder> &&`. "Run it from `stock/` as …": the same form fails from the
// root (session 22 final validation, 27x3 Py #1 on Haiku).
function ranIn(dir, command, cwd) {
  let at = cwd && typeof cwd === 'string' ? cwd : dir;
  try {
    const first = SW.segments(command).find((g) => g.words.length);
    if (first && first.words[0] === 'cd' && first.words[1] && !/\$/.test(first.words[1])) at = path.resolve(at, first.words[1]);
  } catch { /* keep the shell's folder */ }
  let root = dir;
  try { root = fs.realpathSync(dir); } catch { /* keep */ }
  try { at = fs.realpathSync(at); } catch { /* keep */ }
  const rel = path.relative(root, at).split(path.sep).join('/');
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel) || !/^[\w.@+\/-]+$/.test(rel)) return '';
  return rel + '/';
}
function noteSuccess(dir, st, { command, cwd }) {
  const pur = purpose(command);
  const fam = family(command, dir);
  const now = Date.now();
  // A codegen step inside a command that worked but is not all prep (`T=$(mktemp -d); … && sqlc generate -f $T/x.yaml;
  // echo rc=$?; ls $T`): its output may be what made the later success, so it can pair (session 22, holdout3 H3-07 on 1.0.4).
  try { notePrepTry(dir, st, command, now); } catch { /* a hint for pairing only */ }
  if (!fam) return null;
  const preLesson = prePair(dir, st, command, now);
  if (preLesson) return preLesson;
  notePrep(dir, st, command, now);
  // A shell write that is not itself a prep step (`sed -i`, `> file`) is an edit too.
  try { if (projectWrites(dir, command) && !SW.segments(command).filter((g) => g.words.length && !SKIP.has(base(g.words[0]))).every(prepLike)) st.lastEdit = now; } catch { /* unparsable: ignore */ }
  if (!Array.isArray(st.fails)) return null;
  let where = '';
  try { where = ranIn(dir, command, cwd); } catch { where = ''; }
  const envLesson = envPair(dir, st, command, fam, now, where);
  if (envLesson) return envLesson;
  const argLesson = argPair(dir, st, command, fam, now, where);
  if (argLesson) return argLesson;
  if (!pur) return null;
  const f = [...st.fails].reverse().find((x) => !x.paired && x.pur === pur && canon(x.fam) !== canon(fam) && FORM.has(/^exit /.test(x.cls) ? 'failed' : x.cls) && now - x.at < 30 * 60 * 1000);
  if (!f) return null;
  f.paired = true;
  if (guarded(dir, f.fam) || declined(st, canon(f.fam))) return null;
  st.pending = { kind: 'lesson', at: now, fam: f.fam, dkey: canon(f.fam) };
  const job = { test: 'run the tests', build: 'build', lint: 'lint', typecheck: 'type-check', format: 'format the code', install: 'install dependencies', run: 'start the app', generate: 'generate code' }[pur] || pur;
  return P + `\`${f.fam}\` failed here (${f.cls}) and \`${fam}\` then worked for the same job. Keep the lesson so it is not tried again: ` +
    `run nsit similar '${sq(fam)} not ${sq(f.fam)}', then nsit remember --rule 'Use \`${sq(fam)}\` to ${job}, not \`${sq(f.fam)}\`' ` +
    `--because '<why ${sq(f.fam)} fails here, in your words>' --situation '<what you were doing>' --role 'Claude, after a failed command' --blocks '${sq(f.fam)}' ` +
    `(or nsit edit <ref> with the same --role and --blocks if a line already covers it). The plugin then shows the lesson before \`${sq(f.fam)}\` runs again.` + lessonScope(st);
}

// --- prerequisite lessons (holdout3 H3-07) -------------------------------------------------------------------
// A command failed because a generate/build/install step had not run, and worked once that step ran first, in the same
// chain (`sqlc generate && go test ./...`) or as its own command in between. The lesson is "run X before Y"; Y is the
// right command, so no matcher. Only for failures that say something is missing (not a failing assertion), and never
// when a file was edited after the failure (then the fix was in the code).
const PRE_CLASSES = new Set(['build error', 'missing dependency', 'type error', 'command not found', 'failed']);
const CODEGEN = new Set(['sqlc', 'protoc', 'buf', 'swiftgen', 'wire', 'mockgen', 'prisma', 'flatc', 'thrift', 'ent', 'oapi-codegen', 'openapi-generator', 'graphql-codegen', 'xcodegen', 'tuist', 'bindgen', 'cbindgen']);
const PREP_WORD = /^(?:gen|generate|codegen|build|install|bootstrap|compile|sync|prepare|setup|i|ci)$|:(?:build|gen|generate|compile|setup)$/;
function segText(seg) { return seg.words.map((w) => (/^[\w@%+=:,./-]+$/.test(w) ? w : `'${String(w).replace(/'/g, '')}'`)).join(' '); }
// `sqlc version`, `protoc --help`: a look at the tool, never the step that made the command work (Haiku re-run, H3-07 #2).
const probe = (w) => w.slice(1).some((x) => /^(?:version|--version|-v|-V|help|--help|-h)$/.test(x));
function prepLike(seg) {
  const w = seg.words;
  if (!w.length || probe(w) || SKIP.has(base(w[0])) || LOOK.has(base(w[0])) || LOOKUP.has(base(w[0])) || base(w[0]) === 'git') return false;
  if (CODEGEN.has(base(w[0])) || (X.has(base(w[0])) && CODEGEN.has(base(w[1] || '')))) return true;
  const p = segPurpose(seg);
  if (p === 'generate' || p === 'install' || p === 'build') return true;
  return w.slice(1).some((x) => PREP_WORD.test(x));
}
function shownPrep(dir, seg) {
  const t = segText(seg);
  // A step behind a shell variable (`-f $T/sqlc.yaml`, a temp copy) means nothing next session (holdout3 re-run, H3-07 #1).
  return t.length > 80 || /\$/.test(t) || findSecrets(t, { projectDir: dir }).length ? null : t;
}
// A success that is only a prep step, kept for a moment: a later success of the failed command can pair with it.
// Read-only git (`git status`, `git diff`) next to a prep step is a look, not more work (holdout3 re-run, H3-07 #3).
const GIT_LOOK = new Set(['status', 'diff', 'log', 'show', 'rev-parse', 'ls-files']);
const gitLook = (w) => base(w[0]) === 'git' && GIT_LOOK.has(w.slice(1).find((x) => !/^-/.test(x)) || '');
function notePrep(dir, st, command, now) {
  const segs = SW.segments(command).filter((g) => g.words.length && !SKIP.has(base(g.words[0])) && !LOOK.has(base(g.words[0])) && !LOOKUP.has(base(g.words[0])) && !gitLook(g.words) && !probe(g.words));
  if (!segs.length || !segs.every(prepLike)) return;
  // A codegen step behind a shell variable is kept like a tried one, without its `$` arguments (holdout3 H3-07 #1, Sonnet).
  const shown = shownPrep(dir, segs[0]) || (codegen(segs[0].words) ? shownPrep(dir, { words: noVars(segs[0].words) }) : null);
  if (shown) st.prep = { cmd: shown, at: now };
}
const codegen = (w) => CODEGEN.has(base(w[0])) || (X.has(base(w[0])) && CODEGEN.has(base(w[1] || '')));
// The words without those behind a shell variable, and the option naming them (`-f $T/sqlc.yaml` goes as a whole).
function noVars(w) {
  const keep = [];
  for (let i = 0; i < w.length; i++) {
    if (/\$/.test(w[i])) { if (keep.length > 1 && /^-/.test(keep[keep.length - 1])) keep.pop(); continue; }
    keep.push(w[i]);
  }
  return keep;
}
// A codegen step tried inside a command that failed later on (`T=$(mktemp -d) && … && sqlc generate -f $T/x.yaml && ls
// $T/out`): its output may be there all the same, so it can pair like a prep success (session 22, H3-07 #3). Shown
// without arguments behind a shell variable, and the option naming them (`sqlc generate -f $T/sqlc.yaml` -> `sqlc generate`).
function notePrepTry(dir, st, command, now) {
  let segs = [];
  try { segs = SW.segments(command); } catch { return; }
  for (const g of segs) {
    const w = g.words;
    if (!w.length || !codegen(w)) continue;
    if (probe(w)) continue; // a probe, not a step
    const shown = shownPrep(dir, { words: noVars(w) });
    if (shown) { st.prepTry = { cmd: shown, at: now }; return; }
  }
}
function noteEdit(dir) {
  try { const st = state.load(dir); st.lastEdit = Date.now(); state.save(dir, st); } catch { /* a cache */ }
}
// A kept or instruction line already names this step and this command ("Run `.tools/sqlc generate` before `go test
// ./...`"): the lesson is kept, never ask for it again (session 22, holdout3 H3-07 Haiku #2). The step is compared by
// its tool name (path dropped) and its first argument, the command by its family words.
function preKept(dir, pre, fam) {
  const w = String(pre).split(/\s+/).filter(Boolean);
  if (!w.length) return false;
  const step = [base(w[0]), ...w.slice(1, 2)].join(' ').toLowerCase();
  const target = String(fam).toLowerCase();
  const norm = (t) => String(t).toLowerCase().replace(/(?:[\w.-]*\/)+([\w.-]+)/g, '$1'); // `.tools/sqlc` -> `sqlc`
  try {
    return require('./store').entries(dir).some((e) => { const t = norm(e.text); return t.includes(step) && t.includes(target); });
  } catch { return false; }
}
// Holdout3 H3-07 #1 on Haiku (session 22): with the right ask, Claude still called a missing generate step "a one-off".
const PRE_NOT_ONE_OFF = 'A step a command needs first is needed again on every fresh checkout, so it is not a one-off.';
function prePair(dir, st, command, now) {
  if (!Array.isArray(st.fails)) return null;
  const segs = SW.segments(command).filter((g) => g.words.length && !SKIP.has(base(g.words[0])));
  for (const f of [...st.fails].reverse()) {
    if (f.paired || now - f.at >= 30 * 60 * 1000 || !PRE_CLASSES.has(/^exit /.test(f.cls) ? 'failed' : f.cls)) continue;
    if ((st.lastEdit || 0) >= f.at) continue;
    const i = segs.findIndex((g) => canon(family(segText(g), dir) || '') === canon(f.fam));
    if (i < 0) continue;
    let pre = null;
    const before = segs.slice(0, i).filter(prepLike);
    if (before.length) pre = shownPrep(dir, before[0]) || (codegen(before[0].words) ? shownPrep(dir, { words: noVars(before[0].words) }) : null);
    else if (st.prep && st.prep.at >= f.at && now - st.prep.at < 30 * 60 * 1000) pre = st.prep.cmd;
    else if (st.prepTry && st.prepTry.at >= f.at && now - st.prepTry.at < 30 * 60 * 1000) pre = st.prepTry.cmd;
    if (!pre) continue;
    f.paired = true;
    const dkey = 'pre:' + canon(f.fam);
    if (declined(st, dkey) || preKept(dir, pre, f.fam)) return null;
    st.pending = { kind: 'lesson', at: now, fam: f.fam, noGuard: true, dkey, pre: true, rule: `Run \`${sq(pre)}\` before \`${sq(f.fam)}\`` };
    return P + `\`${f.fam}\` failed here (${f.cls}) and worked once \`${sq(pre)}\` ran before it. Keep the lesson so the next session runs it first: ` +
      `run nsit similar '${sq(f.fam)}', then nsit remember --rule 'Run \`${sq(pre)}\` before \`${sq(f.fam)}\`' ` +
      `--because '<why ${sq(f.fam)} fails without it here, in your words>' --situation '<what you were doing>' --role 'Claude, after a failed command'` +
      ` (or nsit edit <ref> with the same --role if a line already covers it). It is a reminder and blocks nothing: \`${sq(f.fam)}\` stays the right command.` +
      ' ' + PRE_NOT_ONE_OFF + lessonScope(st);
  }
  return null;
}

// The same command failed a moment ago and now works with more arguments (`./mvnw test` -> `./mvnw test -pl
// '!integration-tests'`): keep how to run it. No matcher (a prefix matcher would block the working form too), and never
// a form that only skips the tests (holdout2 H2-03).
function argPair(dir, st, command, fam, now, where = '') {
  const main = mainSegment(command);
  if (!main) return null;
  const have = wordHashes(command);
  const f = [...st.fails].reverse().find((x) => {
    if (x.paired || canon(x.fam) !== canon(fam) || !Array.isArray(x.wh) || now - x.at >= 30 * 60 * 1000) return false;
    if (!FORM.has(/^exit /.test(x.cls) ? 'failed' : x.cls) || have.length <= x.wh.length) return false;
    const left = have.slice();
    for (const h of x.wh) { const i = left.indexOf(h); if (i < 0) return false; left.splice(i, 1); }
    return true;
  });
  if (!f) return null;
  const w = main.words;
  for (let i = 0; i < w.length; i++) {
    if (/^-D(?:skipTests|maven\.test\.skip)(?:=true)?$/.test(w[i])) return null;
    if ((w[i] === '-x' || w[i] === '--exclude-task') && /^:?test$/.test(w[i + 1] || '')) return null;
  }
  f.paired = true;
  if (declined(st, 'args:' + canon(fam))) return null;
  // The variables the working command set are part of how to run it (27x3 Py #1, session 20).
  const vars = envOf(command).map(([n, v]) => `${n}=${v}`);
  let shown = [...vars, ...w].map((x) => (/^[\w@%+=:,./-]+$/.test(x) ? x : `"${sq(x).replace(/"/g, '')}"`)).join(' ');
  if (findSecrets(shown, { projectDir: dir }).length || shown.length > 160) return null;
  st.pending = { kind: 'lesson', at: now, fam, noGuard: true, dkey: 'args:' + canon(fam), rule: `Run it ${where ? `from \`${where}\` ` : ''}as \`${sq(shown)}\`` };
  return P + `\`${fam}\` failed here (${f.cls}) and the same command then worked with more arguments: \`${sq(shown)}\`. Keep how to run it here ` +
    `so the next session runs it that way first: run nsit similar '${sq(fam)}', then nsit remember --rule '${sq(st.pending.rule)}' ` +
    `--because '<why it fails without those arguments here, in your words>' --situation '<what you were doing>' --role 'Claude, after a failed command'` +
    ' (or nsit edit <ref> with the same --role if a line already covers it).' + lessonScope(st);
}

// The same command failed a moment ago and now works with a variable set in front of it: keep how to run it.
// No matcher: the bare command and the right form are the same command to a prefix matcher.
function envPair(dir, st, command, fam, now, where = '') {
  const env = envOf(command);
  if (!env.length) return null;
  const key = cmdKey(command);
  const f = [...st.fails].reverse().find((x) => !x.paired && x.key && x.key === key && now - x.at < 30 * 60 * 1000 && env.some(([n]) => !(x.env || []).includes(n)));
  if (!f) return null;
  f.paired = true;
  if (declined(st, 'env:' + canon(fam))) return null;
  // A kept line already says to run it this way (session 22: the Py lesson was asked for a second time).
  try { if (require('./envguard').covered(dir, command, module.exports)) return null; } catch { /* ask as before */ }
  const added = env.filter(([n]) => !(f.env || []).includes(n));
  const withheld = [];
  const pairs = env.map(([n, v]) => {
    if (SECRET_NAME.test(n) || findSecrets(`${n}=${v}`, { projectDir: dir }).length || findSecrets(v, { projectDir: dir }).length) { withheld.push(n); return `${n}=<value>`; }
    return /^[\w@%+=:,./-]*$/.test(v) ? `${n}=${v}` : `${n}='${sq(v)}'`;
  }).join(' ');
  const words = mainSegment(command).words.map((w) => (/^[\w@%+=:,./-]+$/.test(w) ? w : `"${sq(w).replace(/"/g, '')}"`)).join(' ');
  let shown = `${pairs} ${words}`;
  if (findSecrets(shown, { projectDir: dir }).length || shown.length > 160) shown = `${pairs} ${fam} …`;
  const names = added.map(([n]) => n).join(', ');
  st.pending = { kind: 'lesson', at: now, fam, noGuard: true, dkey: 'env:' + canon(fam), rule: `Run it ${where ? `from \`${where}\` ` : ''}as \`${sq(shown)}\`` };
  return P + `\`${fam}\` failed here (${f.cls}) and the same command then worked with ${names} set: \`${sq(shown)}\`. Keep how to run it here so nobody hits ` +
    `the failure again: run nsit similar '${sq(names)} ${sq(fam)}', then nsit remember --rule '${sq(st.pending.rule)}' ` +
    `--because '<why it fails without ${sq(names)}, in your words>' --situation '<what you were doing>' --role 'Claude, after a failed command'` +
    ` (or nsit edit <ref> with the same --role if a line already covers it).` +
    (withheld.length ? ` Never write the value of ${withheld.join(', ')}: name the variable and where its value comes from.` : '') + lessonScope(st);
}

// After Claude kept something while a lesson is pending: does a kept line now catch the failing form? Once.
function lessonCheck(dir, st) {
  const p = st.pending;
  if (!p || p.kind !== 'lesson' || !p.fam || p.checked || p.noGuard) return null;
  p.checked = true;
  if (guarded(dir, p.fam)) return null;
  return P + `the line you kept does not catch \`${sq(p.fam)}\` before it runs again. Add the matcher: nsit edit <ref of that line> ` +
    `--rule '…' --because '…' --situation '…' --blocks '${sq(p.fam)}' (same wording, plus --blocks).`;
}

// A lesson pending, and `nsit similar` lists a line to edit in place that does not catch the failing form: Claude may read
// that line as "already kept" (session 22, J4a on Haiku: the stale test line had just been fixed to the working form).
// Ask for the edit that keeps the lesson in that line, with --blocks. Once per lesson.
function lessonInto(dir, st, resp, cmd) {
  const p = st.pending;
  if (!p || p.kind !== 'lesson' || !p.fam || p.noGuard || p.recorded || p.into) return null;
  // Only a call that names the failing form: a `nsit similar` for anything else lists lines about something else (review).
  if (!String(cmd || '').toLowerCase().includes(String(p.fam).toLowerCase())) return null;
  const m = /\[(?:duplicate|contradiction)\]\s+(.+?:\d+)(?=\s+m:|\s{2}|\s*$)/m.exec(String((resp && resp.stdout) || ''));
  if (!m || guarded(dir, p.fam)) return null;
  const ref = m[1];
  // A line with a matcher of its own: an edit with --blocks would replace it (lib/cli.js guardFor), so no ask (review).
  try {
    const [, file, n] = /^(.*):(\d+)$/.exec(ref);
    const row = (require('./store').readText(dir, file) || '').split('\n')[Number(n) - 1] || '';
    if (/<!--[^>]*\s(?:bash|path|import|code):\S/.test(row)) return null;
  } catch { return null; }
  p.into = true;
  const shown = /\s/.test(ref) ? `'${ref}'` : ref;
  return P + `a lesson is still pending: \`${sq(p.fam)}\` failed here, and the line nsit similar listed (${ref}) does not stop it ` +
    `yet, so the next session could run it again. Keep the lesson in that line now: nsit edit ${shown} --rule '…' --because '…' ` +
    `--situation '…' --role 'Claude, after a failed command' --blocks '${sq(p.fam)}' (same wording if it is already right, plus --blocks).`;
}

// A generate/build step (not an install): what may rewrite tracked outputs from sources (session 21, holdout3 H3-08).
const GEN_WORD = /^(?:gen|generate|codegen|build|compile|regen|regenerate)$|:(?:build|gen|generate|compile|regen)$/;
function genLike(seg) {
  const w = seg.words;
  if (!w.length || SKIP.has(base(w[0])) || LOOK.has(base(w[0])) || LOOKUP.has(base(w[0])) || base(w[0]) === 'git') return false;
  if (CODEGEN.has(base(w[0])) || (X.has(base(w[0])) && CODEGEN.has(base(w[1] || '')))) return true;
  const p = segPurpose(seg);
  if (p === 'generate' || p === 'build') return true;
  return w.slice(1).some((x) => GEN_WORD.test(x));
}
// The generate step of a command, as it would be written next session (null when none, or it hides behind a variable).
function genStep(dir, command) {
  let segs;
  try { segs = SW.segments(command); } catch { return null; }
  const g = segs.find((s) => s.words.length && genLike(s));
  return g ? shownPrep(dir, g) : null;
}

module.exports = { mainSegment, genStep, noteEdit, lessonCheck, lessonInto, envOf, family, purpose, errorClass, outputFailure, noteFailure, noteSuccess, canon, CLASSES, FORM };
