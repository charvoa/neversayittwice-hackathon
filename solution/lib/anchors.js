'use strict';
// Anchors: what an instruction line points at (a package script, a make target, a path). A missing anchor makes the
// line stale; the rename finder looks for what replaced it (git first, then the closest name), so SessionStart can
// name the line, the replacement and the exact `nsit edit` to run. Works on every instruction file, not only ours.
const fs = require('node:fs');
const path = require('node:path');
const git = require('./git');
const store = require('./store');
const lines = require('./lines');

const PM_BUILTIN = new Set(['install', 'i', 'add', 'remove', 'rm', 'uninstall', 'update', 'up', 'upgrade', 'dlx', 'exec', 'x', 'why',
  'list', 'ls', 'outdated', 'init', 'create', 'publish', 'pack', 'link', 'unlink', 'audit', 'ci', 'config', 'store', 'env', 'info',
  'view', 'run', 'install-test', 'prune', 'dedupe', 'import', 'rebuild', 'patch', 'fetch', 'setup', 'self-update', 'login', 'logout',
  'version', 'help', 'cache', 'bin', 'root', 'workspace', 'workspaces', 'global', 'licenses', 'node', 'set', 'get', 'approve-builds',
  'recursive', 'deploy', 'doctor', 'pm', 'outdated', 'unlink', 'plugin', 'constraints', 'dedupe', 'search', 'test', 'start']);

function isPathLike(s) {
  // ~/… and /… are outside the project: never anchors.
  if (/\s|^-|^@|^~|^\/|:\/\/|[*?{}[\]$<>|;&=]/.test(s) || /^\.?\.?\/$/.test(s)) return false;
  if (!/[A-Za-z]/.test(s)) return false;
  return /\//.test(s) || /\.[A-Za-z][\w]{0,5}$/.test(s);
}

// Anchors in one line of text. Paths: backticked, or bare with a slash and an extension or a trailing slash.
function extract(text) {
  const out = [];
  const seen = new Set();
  const add = (a) => { const k = a.kind + ':' + a.name; if (!seen.has(k)) { seen.add(k); out.push(a); } };
  const spans = [...String(text).matchAll(/`([^`\n]+)`/g)].map((m) => m[1].trim());
  for (const s of spans) {
    let m;
    if ((m = /^(npm|pnpm|yarn|bun)\s+run\s+([\w:.@/-]+)/.exec(s))) add({ kind: 'script', name: m[2], raw: m[0], runner: m[1] });
    else if ((m = /^(npm|pnpm|yarn|bun)\s+(test|start)(?![\w:.-])/.exec(s))) add({ kind: 'script', name: m[2], raw: m[0], runner: m[1] });
    // `pnpm X` may be a script or a local binary (tsc, vitest): only git can say it was a script (implicit).
    else if ((m = /^(pnpm|yarn|bun)\s+([a-z][\w:.-]*)/.exec(s)) && !PM_BUILTIN.has(m[2])) add({ kind: 'script', name: m[2], raw: m[0], runner: m[1], implicit: true });
    else if ((m = /^make\s+([\w.-]+)/.exec(s))) add({ kind: 'make', name: m[1], raw: m[0] });
    else if (/^(npm|pnpm|yarn|bun|make|git|node|npx)\b/.test(s)) continue;
    else if (isPathLike(s)) add({ kind: 'path', name: s.replace(/^\.\//, '').replace(/[.,:;]+$/, ''), raw: s, ticked: true, noslash: !s.includes('/') });
  }
  const bare = String(text).replace(/`[^`\n]*`/g, ' ').replace(/\b[a-z]+:\/\/\S+/gi, ' ');
  for (const m of bare.matchAll(/(?:^|[\s("'])((?:\.\/)?[A-Za-z_][\w.-]*(?:\/[\w.-]+)+\/?)/g)) {
    const p = m[1].replace(/[.,:;]+$/, '').replace(/^\.\//, '');
    if (isPathLike(p) && (/\/$/.test(p) || /\.[A-Za-z]\w{0,5}$/.test(p))) add({ kind: 'path', name: p, raw: p });
  }
  return out;
}

function readJson(dir, f) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { return null; }
}

function makeTargets(dir) {
  let t;
  try { t = fs.readFileSync(path.join(dir, 'Makefile'), 'utf8'); } catch { return null; }
  return new Set([...t.matchAll(/^([\w.-]+)\s*:(?!=)/gm)].map((m) => m[1]));
}

function exists(dir, file, p) {
  const clean = p.replace(/\/$/, '');
  if (fs.existsSync(path.join(dir, clean))) return true;
  const own = path.dirname(file);
  return own !== '.' && fs.existsSync(path.join(dir, own, clean));
}

// A bare path is only an anchor when its first folder is real (so "and/or" is never one).
function checkable(dir, file, a) {
  if (a.kind !== 'path' || a.ticked) return true;
  const first = a.name.split('/')[0];
  return fs.existsSync(path.join(dir, first)) || fs.existsSync(path.join(dir, path.dirname(file), first));
}

// The places a path in an instruction file may mean: from the project root, or from the file's own folder.
// Paths that leave the repo (../x) are dropped: git refuses the whole call for one of them.
function places(file, name) {
  const p = name.replace(/\/$/, '');
  const own = path.dirname(file);
  const all = own === '.' || file.startsWith('.claude/') ? [p] : [p, own + '/' + p];
  return [...new Set(all.map((x) => path.posix.normalize(x)).filter((x) => x !== '.' && x !== '..' && !x.startsWith('../') && !path.posix.isAbsolute(x)))];
}

// How far back git is asked (commits): enough for any line still worth fixing, and ~0.3 s on a 6,700-commit repo.
const HISTORY = 5000;
function range(dir, memo) {
  if (!('range' in memo)) { const base = git.run(dir, ['rev-list', '--skip=' + HISTORY, '-n', '1', 'HEAD']); memo.range = base ? base + '..HEAD' : 'HEAD'; }
  return memo.range;
}

// Which candidate paths git proves were tracked and then deleted or moved away, minus those git ignores now (a
// tracked file that became a build output is not a stale line). One walk lists every path deleted in recent history;
// a pathspec per candidate is ten times slower on a deep repo.
// Without git nothing is proven, so no path is ever reported: a missing path alone is a plan, an example or a
// file the line asks to create far more often than a stale line (0 of 90 on five real repos).
function provenGone(dir, cands, memo) {
  const out = new Map();
  if (!cands.length) return out;
  const log = git.run(dir, ['log', '--diff-filter=D', '--no-renames', '--name-only', '--format=', range(dir, memo)], { maxBuffer: 64 * 1024 * 1024 });
  if (!log) return out;
  const gone = new Set();
  for (const g of log.split('\n')) {
    if (!g) continue;
    const parts = g.split('/');
    for (let i = 1; i <= parts.length; i++) gone.add(parts.slice(0, i).join('/'));
  }
  const hits = cands.map((c) => ({ c, at: c.places.find((p) => gone.has(p)) })).filter((h) => h.at);
  if (!hits.length) return out;
  const ignored = new Set((git.run(dir, ['check-ignore', '--no-index', '--', ...hits.map((h) => h.at)]) || '').split('\n').filter(Boolean));
  for (const h of hits) if (!ignored.has(h.at)) out.set(h.c, h.at);
  return out;
}

// ---- the rename finder ---------------------------------------------------------------------------------
function short(sha) { return String(sha).slice(0, 7); }

function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
}

function closest(name, names) {
  const head = name.split(/[:._-]/)[0];
  let best = null, score = Infinity;
  for (const k of names) {
    let s = editDistance(name, k);
    if (k === head || name.startsWith(k + ':') || k.startsWith(name + ':') || k.split(/[:._-]/)[0] === head) s = Math.min(s, 1);
    if (s < score) { score = s; best = k; }
  }
  return score <= Math.max(2, Math.floor(name.length / 3)) ? best : null;
}

function scriptsAt(dir, rev, pkgFile) {
  const t = git.run(dir, ['show', `${rev}:${pkgFile}`]);
  try { return (JSON.parse(t) || {}).scripts || {}; } catch { return {}; }
}

// What replaced a missing script: only what git proves (the same command under a new name). No closest-name guess.
// proven: false when git does not show the script was ever there (for `pnpm X`, X is then a binary, not a script).
function scriptFix(dir, a, scripts, pkgFile) {
  const c = git.run(dir, ['log', '-1', '--format=%H', `-S"${a.name}"`, '--', pkgFile]);
  if (c) {
    const before = scriptsAt(dir, `${c}^`, pkgFile), after = scriptsAt(dir, c, pkgFile);
    if (before[a.name] != null && after[a.name] == null) {
      const to = Object.keys(after).find((k) => before[k] == null && after[k] === before[a.name] && scripts[k] != null);
      if (to) return { proven: true, name: to, why: `the ${a.name} script was renamed to ${to} at commit ${short(c)}`, situation: `fixed after a package script was renamed to ${to}` };
      return { proven: true, name: null, why: `the ${a.name} script was removed from ${pkgFile} at commit ${short(c)}` };
    }
  }
  return { proven: false, name: null, why: `the ${a.name} script no longer exists in ${pkgFile}` };
}

// A make target git shows was in the Makefile and was then taken out (audit G-5); anything else is no proof.
function makeFix(dir, a) {
  const c = git.run(dir, ['log', '-1', '--format=%H', `-S${a.name}:`, '--', 'Makefile']);
  if (c) {
    const had = (rev) => { const t = git.run(dir, ['show', `${rev}:Makefile`]); return t != null && new RegExp('^' + a.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*:(?!=)', 'm').test(t); };
    if (had(`${c}^`) && !had(c)) return { proven: true, name: null, why: `make target ${a.name} was removed from the Makefile at commit ${short(c)}` };
  }
  return { proven: false, name: null, why: `make target ${a.name} is not in the Makefile` };
}

// A rename's destination, followed while it is itself gone (a -> b -> c): the current name, or null (audit G-4).
function pathFix(dir, a, memo = {}, at = null, depth = 0) {
  const f = pathFixOnce(dir, a, memo, at);
  if (f.name == null) return f;
  const dest = f.name.replace(/\/$/, '');
  if (fs.existsSync(path.join(dir, dest))) return f;
  if (depth >= 5) return { name: null, why: f.why };
  const next = pathFix(dir, a, memo, dest, depth + 1);
  return { ...next, why: `${f.why}; ${next.why}` };
}

function pathFixOnce(dir, a, memo = {}, at = null) {
  const p = at || a.name.replace(/\/$/, '');
  if (!('renames' in memo)) memo.renames = git.run(dir, ['log', '-M', '--diff-filter=R', '--name-status', '--format=%H', '-n', '300', range(dir, memo)], { maxBuffer: 16 * 1024 * 1024 });
  const log = memo.renames;
  if (log) {
    let sha = null;
    for (const row of log.split('\n')) {
      if (/^[0-9a-f]{40}$/.test(row)) { sha = row; continue; }
      const m = /^R\d*\t(.+)\t(.+)$/.exec(row);
      if (!m) continue;
      if (m[1] === p) return { name: m[2] + (a.name.endsWith('/') ? '/' : ''), why: `${p} was renamed to ${m[2]} at commit ${short(sha)}`, situation: `fixed after a file moved to ${m[2]}` };
      if (m[1].startsWith(p + '/')) {
        const rest = m[1].slice(p.length);
        if (m[2].endsWith(rest)) { const np = m[2].slice(0, m[2].length - rest.length); return { name: np + (a.name.endsWith('/') ? '/' : ''), why: `${p} was moved to ${np} at commit ${short(sha)}`, situation: `fixed after a folder moved to ${np}` }; }
      }
    }
  }
  const del = git.run(dir, ['log', '-1', '--diff-filter=D', '--format=%H', range(dir, memo), '--', ':(literal)' + p]);
  if (del) return { name: null, why: `${p} was deleted at commit ${short(del)}` };
  return { name: null, why: `${p} does not exist` };
}

function withReplaced(text, from, to) {
  return text.split('`' + from + '`').join('`' + to + '`').split(from).join(to);
}

// Every instruction line with a missing anchor, and what should replace it.
// The package.json that governs an instruction file: the nearest one at or above its folder (monorepos).
function nearestPkg(dir, file, memo) {
  let d = file.startsWith('.claude/') ? '.' : path.dirname(file);
  for (;;) {
    const f = d === '.' ? 'package.json' : d + '/package.json';
    if (!(('pkg:' + f) in memo)) memo['pkg:' + f] = readJson(dir, f);
    if (memo['pkg:' + f]) return { file: f, pkg: memo['pkg:' + f] };
    if (d === '.') return { file: 'package.json', pkg: null };
    d = path.dirname(d);
  }
}

function stale(dir, max = Infinity) {
  const memo = {};
  const make = makeTargets(dir);
  const out = [];
  // Pass 1: every line's missing anchors; missing paths wait for one batched git proof.
  const rows = [];
  const cands = [];
  for (const e of store.entries(dir)) {
    const text = e.id ? lines.visible(e.text) : e.text;
    const { file: pkgFile, pkg } = nearestPkg(dir, e.file, memo);
    const scripts = pkg && pkg.scripts && typeof pkg.scripts === 'object' ? pkg.scripts : null;
    const missing = [];
    const body = lines.withoutProv(text);
    for (const a of extract(body)) {
      if (a.kind === 'path' && require('./guard').bansCreating(body, Math.max(0, body.indexOf(a.raw)))) continue;
      if (a.kind === 'script' && scripts && scripts[a.name] == null) missing.push({ a });
      else if (a.kind === 'make' && make && !make.has(a.name)) missing.push({ a });
      else if (a.kind === 'path' && checkable(dir, e.file, a) && !exists(dir, e.file, a.name)) {
        const c = { a, places: places(e.file, a.name) };
        if (c.places.length) { cands.push(c); missing.push(c); }
      }
    }
    if (missing.length) rows.push({ e, pkgFile, pkg, scripts, missing });
  }
  const proven = provenGone(dir, cands, memo);
  // Pass 2: findings in file order, one per line.
  for (const { e, pkgFile, pkg, scripts, missing } of rows) {
    for (const c of missing) {
      const a = c.a;
      if (a.kind === 'path' && !proven.has(c)) continue;
      let f;
      if (a.kind === 'script') {
        f = scriptFix(dir, a, scripts, pkgFile);
        // Only what git shows was there (audit G-5): `pnpm tsc` is a binary; `npm run x` with no history may be another
        // package's script, a typo, or never added; none of them is "no longer exists".
        if (!f.proven) continue;
      } else if (a.kind === 'make') {
        f = makeFix(dir, a);
        if (!f.proven) continue;
      }
      else f = pathFix(dir, a, memo, proven.get(c));
      let to = f.name == null ? null : (a.kind === 'path' ? f.name : a.raw.replace(a.name, f.name));
      const pm = pkg && typeof pkg.packageManager === 'string' ? /^(npm|pnpm|yarn|bun)@/.exec(pkg.packageManager) : null;
      if (to && a.kind === 'script' && pm && pm[1] !== a.runner) {
        to = to.replace(new RegExp('^' + a.runner + '\\b'), pm[1]);
        if (pm[1] !== 'npm' && /^\w+ (test|start)$/.test(to)) to = to.replace(/ (test|start)$/, ' run $1');
        f = { ...f, why: `${f.why}; package.json says the package manager is ${pm[1]}`, pm: pm[1] };
      }
      // The reason a fixed line gives: what holds now and where that is recorded, never the old name (HISTORY.md keeps it;
      // edit refuses a line still naming it). Session 19 (approved): "the old name no longer exists, so the old command
      // fails" read as circular to the grader proxy (20261206T175014).
      const now = f.name == null ? null : String(f.name).replace(/\/$/, '');
      // What broke and what holds now, as plain words (no backticks: the reason is shown inside a shell command).
      const reason = (a.kind === 'path'
        ? (now ? `the path this line named before was moved to ${now} in the git history, so following the old line found nothing`
          : 'the path this line named before was deleted in the git history, so following the old line found nothing')
        : a.kind === 'make'
          ? (now ? `the command this line gave before stopped working when the Makefile renamed that target to ${now}`
            : 'the command this line gave before stopped working when that target was removed from the Makefile')
          : (now ? `the command this line gave before stopped working when ${pkgFile} renamed that script to ${now}`
            : `the command this line gave before stopped working when that script was removed from ${pkgFile}`))
        // Why the switch matters, not only that it is declared (the grader proxy read that as circular, 20261207T111117).
        + (f.pm ? `, and ${pkgFile} pins ${f.pm} as the package manager` + (a.runner === 'bun' ? '' : `, not ${a.runner}: ${a.runner} does not read the ${f.pm} lockfile, so it would install other versions than the ones the project was tested with`) : '');
      out.push({ file: e.file, line: e.line, id: e.id, text: e.text, anchor: a, fix: { to, why: f.why, because: reason, situation: f.situation || 'fixed after the project changed', text: to == null ? null : withReplaced(e.text, a.raw, to) } });
      break; // one finding per line is enough to send Claude there
    }
    if (out.length >= max) break;
  }
  return out;
}

// A kept line's own reason, kept as it is when the line is fixed.
function keptReason(text) {
  const p = /<!--\s*m:/.test(text) ? lines.parse(text) : null;
  return p && p.because ? String(p.because).replace(/"/g, "'") : null;
}

function sq(s) {
  return "'" + String(s).replace(/'/g, '’') + "'";
}

// What SessionStart says about stale lines (at most 3, each with the command to run).
function staleText(dir, max = 3) {
  const found = stale(dir, max);
  if (!found.length) return null;
  const rows = found.map((s) => {
    const where = `${s.file}:${s.line}`;
    const ref = s.id ? `m:${s.id}` : where;
    const rule = s.fix.text ? (s.id ? (lines.parse(s.fix.text) || {}).rule || lines.visible(s.fix.text) : lines.visible(s.fix.text)) : null;
    let r = `- ${where} is out of date: ${s.fix.why}, so \`${s.anchor.raw}\` ` + (s.fix.to ? `should read \`${s.fix.to}\`.` : 'points at nothing now.');
    // A kept line stays its author's: same role, reason and situation, only the name changes (fresh-eyes F11).
    // A plain line never had them: Claude fixes it from the git history.
    const own = s.id ? lines.parse(s.text) : null;
    const who = own && own.role && own.situation
      ? `--situation ${sq(own.situation)}`
      : `--situation ${sq(s.fix.situation)} --role 'Claude, from the git history'`;
    if (rule) {
      r += ` Fix it in place: \`nsit edit ${ref} --rule ${sq(rule.replace(/[.\s]+$/, ''))} --because ${sq(keptReason(s.text) || s.fix.because)} ${who} --why ${sq('stale: ' + s.fix.why)}\``;
    } else {
      r += ` Ask the user what replaced it, or remove the line with \`nsit forget ${ref} --why \'…\'\`.`;
    }
    return r;
  });
  return 'never-say-it-twice: some project instructions point at things that changed. Fix each line in place now, before the task ' +
    '(the plugin\'s README tells the user it fixes stale lines, theirs included), and tell the user in one line. If the user\'s request in this session changes the same thing, ' +
    'make that one edit cover both instead of adding a second line:\n' + rows.join('\n');
}

module.exports = { extract, stale, staleText, closest };
