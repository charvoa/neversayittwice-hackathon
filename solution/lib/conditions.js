'use strict';
// End conditions: when a kept rule stops applying. Checked by the hooks (SessionStart, after git commands, on
// prompts), which retire a met rule themselves. Git is the ground truth; with no git, git-based kinds stay unknown
// (met: null) and the conversation path ("we merged it") takes over.
//   branch_merged=<branch>   merged (is-ancestor), squash-merged (its changes are on main, or a commit on main names it
//                            since the rule's date), or deleted after we saw it (the recorded tip)
//   released=<version|name>  package.json / pyproject version, a tag, or a CHANGELOG heading at or above it
//   file_exists=<path> / file_absent=<path> / date_after=YYYY-MM-DD / commit_matches=<words>
//   file_contains=<path>:<text> / file_lacks=<path>:<text>  the file (does not) contain the text, literally (holdout3 H3-03)
const fs = require('node:fs');
const path = require('node:path');
const git = require('./git');
const store = require('./store');
const lines = require('./lines');

const KINDS = ['branch_merged', 'released', 'file_exists', 'file_absent', 'date_after', 'commit_matches', 'file_contains', 'file_lacks'];
// Ends decided by reading files only: cheap enough to check right after an edit or a Bash command.
const FILE_KINDS = ['file_exists', 'file_absent', 'file_contains', 'file_lacks'];

// file_contains / file_lacks: "<path>:<text>". Spaces were stored as _, so _ in the text matches a space or an underscore.
function fileText(value) {
  const v = String(value || '');
  const i = v.indexOf(':');
  if (i <= 0) return null;
  const file = v.slice(0, i), text = v.slice(i + 1);
  if (!text) return null;
  const re = new RegExp(text.split('_').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(?:_|\\s+)'));
  return { file, text: plain(text), re };
}

function parseSpec(spec) {
  const m = /^\s*([a-z_]+)\s*=\s*(.+?)\s*$/.exec(String(spec || ''));
  if (!m) throw new Error(`bad --ends "${spec}": use kind=value, e.g. branch_merged=redesign, released=v2, date_after=2027-01-31`);
  if (!KINDS.includes(m[1])) throw new Error(`unknown end kind "${m[1]}": use one of ${KINDS.join(', ')}`);
  return { kind: m[1], value: m[2].replace(/\s+/g, '_') };
}

function plain(v) {
  return String(v).replace(/_/g, ' ');
}

function describe(ends) {
  const v = plain(ends.value);
  switch (ends.kind) {
    case 'branch_merged': return `the ${v} branch is merged`;
    case 'released': return `${/^\d/.test(v) ? 'version ' : ''}${v} is released`;
    case 'file_exists': return `${v} exists`;
    case 'file_absent': return `${v} is removed`;
    case 'date_after': return `after ${v}`;
    case 'commit_matches': return `a commit mentions ${v}`;
    case 'file_contains': { const f = fileText(ends.value); return f ? `${f.file} contains "${f.text}"` : `${v} matches`; }
    case 'file_lacks': { const f = fileText(ends.value); return f ? `${f.file} no longer contains "${f.text}"` : `${v} changes`; }
    default: return `${ends.kind} ${v}`;
  }
}

// ---- git helpers (memoised per sweep) ---------------------------------------------------------------
function memo(m, key, fn) {
  if (!m) return fn();
  if (!(key in m)) m[key] = fn();
  return m[key];
}
function isRepo(dir, m) {
  return memo(m, 'repo', () => git.run(dir, ['rev-parse', '--is-inside-work-tree']) === 'true');
}
function ok(dir, args) {
  return git.run(dir, args) !== null;
}
function defaultBranch(dir, m) {
  return memo(m, 'main', () => {
    const o = git.run(dir, ['symbolic-ref', '--quiet', '--short', 'refs/remotes/origin/HEAD']);
    if (o) return o;
    for (const b of ['main', 'master', 'trunk', 'develop']) if (ok(dir, ['rev-parse', '--verify', '--quiet', `refs/heads/${b}`])) return b;
    for (const b of ['main', 'master', 'trunk', 'develop']) if (ok(dir, ['rev-parse', '--verify', '--quiet', `refs/remotes/origin/${b}`])) return 'origin/' + b;
    return null; // no default branch: merged into what is unknown (the current branch is not one)
  });
}
function branches(dir, m) {
  return memo(m, 'branches', () => (git.run(dir, ['for-each-ref', '--format=%(refname:short)', 'refs/heads', 'refs/remotes']) || '').split('\n').filter(Boolean));
}
function remotes(dir, m) {
  return memo(m, 'remotes', () => (git.run(dir, ['remote']) || '').split('\n').filter(Boolean));
}
// The branch itself, or a remote's copy of it (origin/redesign); never another branch ending in the same word.
function branchRef(dir, name, m) {
  const all = branches(dir, m);
  if (all.includes(name)) return name;
  for (const r of remotes(dir, m)) if (all.includes(`${r}/${name}`)) return `${r}/${name}`;
  return null;
}
function shallow(dir, m) {
  return memo(m, 'shallow', () => git.run(dir, ['rev-parse', '--is-shallow-repository']) === 'true');
}
function sha(dir, ref, m) {
  if (m && m.refSha && m.refSha.has(ref)) return m.refSha.get(ref);
  return git.run(dir, ['rev-parse', '--verify', '--quiet', ref + '^{commit}']);
}
function ancestor(dir, a, b) {
  return ok(dir, ['merge-base', '--is-ancestor', a, b]);
}
// Is the branch's work on main? 'merged' (its tip is on main), 'squash' (every change it made since the fork point is
// already on main: a squash or rebase merge) or false. `main...tip` is the diff from the fork point in one call (it
// was a merge-base, then a diff: session 21, perf); an empty one is either merged or a branch with no net change.
function onMain(dir, tip, main) {
  const out = git.run(dir, ['diff', '--name-only', `${main}...${tip}`]);
  if (out === null) return false; // no fork point (unrelated histories) or no such commit
  const files = out.split('\n').filter(Boolean);
  if (!files.length) return ancestor(dir, tip, main) ? 'merged' : false;
  return ok(dir, ['diff', '--quiet', main, tip, '--', ...files]) ? 'squash' : false;
}
function wordsRe(words) {
  return String(words).split(/[_\s]+/).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[ _/-]');
}
// A merge-shaped commit on main that names the branch: "Merge branch 'x'", "Merge pull request #1 from u/x",
// or a squash subject ending in "(#12)". A commit that only uses the branch's words is not one (audit G-2).
function mergeCommit(dir, words, since, main) {
  const re = wordsRe(words);
  const args = ['log', main, '-50', '--format=%h%x09%s', '-i', '-E', `--grep=${re}`];
  if (since) args.push(`--since=${since} 00:00`);
  const named = new RegExp(`(^|[^a-z0-9])${re}($|[^a-z0-9])`, 'i');
  for (const row of (git.run(dir, args) || '').split('\n')) {
    const [h, subj = ''] = row.split('\t');
    if (!h || !named.test(subj)) continue;
    if (/^Merge (branch|remote-tracking branch|pull request)\b/i.test(subj) || /\(#\d+\)\s*$/.test(subj)) return h;
  }
  return null;
}
// Only on main's first-parent line: a commit main itself made (a fresh branch points at one), not merged-in work.
function onFirstParent(dir, tip, main, m) {
  const list = memo(m, 'fp:' + main, () => new Set((git.run(dir, ['rev-list', '--first-parent', '--max-count=10000', main]) || '').split('\n').filter(Boolean)));
  return list.has(tip);
}
function grepMain(dir, words, since, main) {
  const re = wordsRe(words);
  const args = ['log', main, '-1', '--format=%h', '-i', '-E', `--grep=${re}`];
  if (since) args.push(`--since=${since} 00:00`);
  return git.run(dir, args) || null;
}

// ---- versions ------------------------------------------------------------------------------------------
// Semver-ish: [major, minor, patch] plus .pre (the pre-release identifiers, or null). 2.0.0-beta.2 < 2.0.0.
function parseVersion(s) {
  const m = /^v?(\d{1,4})(?:\.(\d+))?(?:\.(\d+))?(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/i.exec(String(s).trim());
  if (!m) return null;
  const v = [Number(m[1]), Number(m[2] || 0), Number(m[3] || 0)];
  v.pre = m[4] ? m[4].split('.') : null;
  return v;
}
function comparePre(a, b) {
  if (!a && !b) return 0;
  if (!a) return 1; // a release is above its pre-releases
  if (!b) return -1;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] == null) return -1;
    if (b[i] == null) return 1;
    const na = /^\d+$/.test(a[i]), nb = /^\d+$/.test(b[i]);
    if (na && nb && Number(a[i]) !== Number(b[i])) return Number(a[i]) - Number(b[i]);
    if (na !== nb) return na ? -1 : 1;
    if (!na && a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  }
  return 0;
}
function atLeast(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return comparePre(a.pre || null, b.pre || null) >= 0;
}
// The version a tag names: v2.0.0, 2.0.0, or <this package's name>@2.0.0. Other packages' tags name nothing here.
function tagVersion(tag, pkgName) {
  let t = tag;
  if (pkgName && t.startsWith(pkgName + '@')) t = t.slice(pkgName.length + 1);
  if (!/\./.test(t) && !/^v\d/i.test(t)) return null; // a bare number (2025) is not a version tag (audit G-3)
  return parseVersion(t);
}
const READ_FILES = ['package.json', 'pyproject.toml', 'Cargo.toml', 'CHANGELOG.md', 'CHANGES.md', 'HISTORY.md', 'changelog.md'];
// A file as the default branch has it (an uncommitted or feature-branch bump is not a release, audit G-3);
// with no git or no default branch, the working tree.
function readAt(dir, f, m) {
  if (m && m.atMain !== undefined ? m.atMain : (m ? (m.atMain = isRepo(dir, m) ? defaultBranch(dir, m) : null) : (isRepo(dir) ? defaultBranch(dir) : null))) {
    const main = m ? m.atMain : defaultBranch(dir);
    // One ls-tree tells which of the files we read exist on main; each one is read once per sweep.
    const present = memo(m, 'present:' + main, () => {
      const o = git.run(dir, ['ls-tree', '--name-only', main, '--', ...READ_FILES]);
      return o === null ? null : new Set(o.split('\n').filter(Boolean));
    });
    if (present && READ_FILES.includes(f) && !present.has(f)) throw new Error('absent');
    const t = memo(m, 'at:' + main + ':' + f, () => git.run(dir, ['show', `${main}:./${f}`]));
    if (t === null) throw new Error('absent');
    return t;
  }
  return fs.readFileSync(path.join(dir, f), 'utf8');
}
function readJson(dir, f, m) {
  try { return JSON.parse(readAt(dir, f, m)); } catch { return null; }
}
function manifestVersion(dir, m) {
  const p = readJson(dir, 'package.json', m);
  if (p && typeof p.version === 'string') return { v: p.version, where: 'package.json' };
  for (const f of ['pyproject.toml', 'Cargo.toml']) {
    let t;
    try { t = readAt(dir, f, m); } catch { continue; }
    const vm = /^\s*version\s*=\s*["']([^"']+)["']/m.exec(t);
    if (vm) return { v: vm[1], where: f };
  }
  return null;
}
function changelogHeadings(dir, m) {
  for (const f of ['CHANGELOG.md', 'CHANGES.md', 'HISTORY.md', 'changelog.md']) {
    let t;
    try { t = readAt(dir, f, m); } catch { continue; }
    return { file: f, heads: t.split('\n').filter((l) => /^#{1,3}\s/.test(l)) };
  }
  return null;
}
function headingVersion(h) {
  // The version leads the heading ("## [2.0.0] - date", "## v2.1", "## Version 2.0", "## Release 2.0"); a version
  // further in ("### Requires Node 20.1") is not a release heading (audit G-3).
  const m = /^#{1,3}\s+\[?(?:(?:version|release)\s+)?v?(\d{1,3})\.(\d+)(?:\.(\d+))?(?![\d.-])/i.exec(h);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] || 0)] : null;
}

function labelRe(label) {
  return new RegExp(`(^|[^a-z0-9])${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`, 'i');
}
function released(dir, value, m) {
  m = m || {};
  const target = parseVersion(plain(value));
  const label = plain(value).toLowerCase();
  const lre = labelRe(label);
  const mv = manifestVersion(dir, m);
  const pj = readJson(dir, 'package.json', m);
  const pkgName = pj && typeof pj.name === 'string' ? pj.name : null;
  if (target && mv) {
    const cur = parseVersion(mv.v);
    if (cur && atLeast(cur, target)) return { met: true, why: `${mv.where} is at version ${mv.v}` };
  }
  if (isRepo(dir, m)) {
    const tags = memo(m, 'tags', () => (git.run(dir, ['tag', '--list']) || '').split('\n').filter(Boolean));
    const t = tags.find((x) => {
      if (target) { const tv = tagVersion(x, pkgName); return tv && atLeast(tv, target); }
      return lre.test(x);
    });
    if (t) return { met: true, why: `the tag ${t} exists` };
  }
  const cl = changelogHeadings(dir, m);
  if (cl) {
    const h = cl.heads.find((x) => {
      if (target) { const hv = headingVersion(x); return hv && atLeast(hv, target); }
      return !/^#+\s*\[?unreleased/i.test(x) && lre.test(x.replace(/^#+\s*/, ''));
    });
    if (h) return { met: true, why: `${cl.file} has a heading for ${h.replace(/^#+\s*/, '').trim()}` };
  }
  return { met: false, why: '' };
}

function branchMerged(dir, ends, since, m) {
  if (!isRepo(dir, m)) return { met: null, why: 'no git repository' };
  const main = defaultBranch(dir, m);
  if (!main) return { met: null, why: 'no default branch to merge into' };
  const name = plain(ends.value).replace(/ /g, '_');
  const ref = branchRef(dir, ends.value, m) || branchRef(dir, name, m);
  if (ref && ref !== main) {
    const tip = sha(dir, ref, m);
    // A branch with no work of its own (still at the commit it was made from) is not merged (audit B-7).
    const idle = tip && ((ends.fresh && ends.tip && tip.startsWith(ends.tip)) || (!ends.tip && tip === sha(dir, main, m)));
    if (idle) return { met: false, why: '' };
    const how = tip ? onMain(dir, tip, main) : false;
    if (how === 'merged') return { met: true, why: `the ${ends.value} branch was merged into ${main}` };
    if (how === 'squash') return { met: true, why: `the ${ends.value} branch was squash-merged into ${main}` };
    return { met: false, why: '' };
  }
  const old = ends.tip && sha(dir, ends.tip);
  if (old && !ends.fresh) {
    const how = onMain(dir, old, main);
    if (how === 'merged') return { met: true, why: `the ${ends.value} branch was merged into ${main}, then deleted` };
    if (how === 'squash') return { met: true, why: `the ${ends.value} branch was squash-merged into ${main}, then deleted` };
  }
  const c = mergeCommit(dir, ends.value, since, main);
  if (c) return { met: true, why: `the ${ends.value} branch is gone and commit ${c} on ${main} merges it` };
  // Its last commit is still here. On another branch or tag (renamed, copied, pushed elsewhere): the work goes on, so
  // the rule stays (audit G-1). On no ref at all: deleted without being merged. That is not proof the condition is
  // met, so the rule stays and the person is asked (decision 5b). An unreachable tip (single-branch or shallow clone,
  // another machine) says nothing.
  if (ends.tip && old && !shallow(dir, m)) {
    const refs = (git.run(dir, ['for-each-ref', '--contains', old, '--format=%(refname:short)', 'refs/heads', 'refs/remotes', 'refs/tags']) || '')
      .split('\n').map((r) => r.trim()).filter((r) => r && r !== main && !/\/HEAD$/.test(r) && r !== 'origin/' + main);
    if (refs.length) return { met: false, why: `the ${ends.value} work is still on ${refs[0]}` };
    return { met: false, ask: true, why: `the ${ends.value} branch was deleted without being merged into ${main}` };
  }
  if (ends.tip && !old) return { met: null, why: `the ${ends.value} branch cannot be seen from this clone` };
  return { met: false, why: '' };
}

function evaluate(dir, ends, { since, memo: m } = {}) {
  try {
    const v = plain(ends.value);
    switch (ends.kind) {
      case 'branch_merged': return branchMerged(dir, ends, since, m);
      case 'released': return released(dir, ends.value, m);
      case 'file_exists': return fs.existsSync(path.join(dir, v)) ? { met: true, why: `${v} now exists` } : { met: false, why: '' };
      case 'file_absent': return !fs.existsSync(path.join(dir, v)) ? { met: true, why: `${v} was removed` } : { met: false, why: '' };
      case 'date_after': return /^\d{4}-\d{2}-\d{2}$/.test(v) && store.today() > v ? { met: true, why: `it is past ${v}` } : { met: false, why: '' };
      case 'commit_matches': {
        if (!isRepo(dir, m)) return { met: null, why: 'no git repository' };
        if (v.trim().split(/\s+/).length < 2) return { met: null, why: 'one word is too weak to end a rule' };
        const c = grepMain(dir, ends.value, since, defaultBranch(dir, m) || 'HEAD');
        return c ? { met: true, why: `commit ${c} mentions ${v}` } : { met: false, why: '' };
      }
      case 'file_contains':
      case 'file_lacks': {
        const f = fileText(ends.value);
        if (!f) return { met: null, why: 'no file and text' };
        let t;
        try { const full = path.join(dir, f.file); if (fs.statSync(full).size > 1024 * 1024) return { met: null, why: 'file too big' }; t = fs.readFileSync(full, 'utf8'); } catch { return { met: null, why: `${f.file} is missing` }; }
        const has = f.re.test(t);
        if (ends.kind === 'file_contains') return has ? { met: true, why: `${f.file} now contains "${f.text}"` } : { met: false, why: '' };
        return has ? { met: false, why: '' } : { met: true, why: `${f.file} no longer contains "${f.text}"` };
      }
      default: return { met: null, why: 'unknown kind' };
    }
  } catch {
    return { met: null, why: 'could not check' };
  }
}

// At record time: is the condition sensible, and not already true? Records the branch tip so a later delete is seen.
function validate(dir, ends) {
  const v = plain(ends.value);
  const out = { ...ends };
  if (!v) return { ok: false, error: 'refused: --ends needs a value.' };
  const m = {};
  if (ends.kind === 'branch_merged') {
    if (!isRepo(dir, m)) return { ok: true, ends: out };
    const ref = branchRef(dir, ends.value, m);
    if (!ref) {
      const list = branches(dir, m).filter((b) => !b.endsWith('/HEAD')).slice(0, 10);
      return { ok: false, error: `refused: there is no branch "${ends.value}". Branches here: ${list.join(', ') || 'none'}. Use the exact branch name, or --ends commit_matches=<words> if it does not exist yet.` };
    }
    const tip = sha(dir, ref);
    if (tip && defaultBranch(dir, m) && ancestor(dir, tip, defaultBranch(dir, m))) {
      // A new branch still at a commit of main has no work yet: keep it, marked fresh (audit B-7).
      if (onFirstParent(dir, tip, defaultBranch(dir, m), m)) { out.tip = tip.slice(0, 10); out.fresh = true; return { ok: true, ends: out }; }
      return { ok: false, error: `refused: the ${ends.value} branch is already merged into ${defaultBranch(dir, m)}, so the rule would end at once. Check the branch name.` };
    }
    if (tip) out.tip = tip.slice(0, 10);
    return { ok: true, ends: out };
  }
  if (ends.kind === 'file_contains' || ends.kind === 'file_lacks') {
    const f = fileText(ends.value);
    if (!f) return { ok: false, error: `refused: ${ends.kind} needs <path>:<text>, e.g. ${ends.kind}=pyproject.toml:>=3.9` };
    const rel = path.normalize(f.file);
    if (path.isAbsolute(rel) || rel.startsWith('..')) return { ok: false, error: 'refused: the file must be inside the project, as a path from its root.' };
    if (/--|<!|-->/.test(ends.value)) return { ok: false, error: 'refused: the text cannot contain "--" (it would end the line\'s comment).' };
    if (!fs.existsSync(path.join(dir, rel))) return { ok: false, error: `refused: ${f.file} does not exist, so the rule could never end. Use a path from the project root.` };
  }
  if (ends.kind === 'commit_matches' && v.trim().split(/\s+/).length < 2) {
    return { ok: false, error: 'refused: commit_matches needs at least two words (e.g. commit_matches=audit_done), so an unrelated commit cannot end the rule.' };
  }
  if (ends.kind === 'date_after' && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || v < store.today())) {
    return { ok: false, error: 'refused: date_after needs a future date as YYYY-MM-DD.' };
  }
  const now = evaluate(dir, out, { since: store.today(), memo: m });
  if (now.met === true) return { ok: false, error: `refused: this end condition is already true now (${now.why}), so the rule would end at once. Check the value.` };
  return { ok: true, ends: out };
}

// The end condition of a kept line, from its trailing comment (works for hand-edited lines too).
function endsOf(text) {
  const c = /<!--\s*m:[0-9a-z]+([\s\S]*?)-->/i.exec(text);
  if (!c) return null;
  const e = /\bends:([a-z_]+)=(\S+)/.exec(c[1]);
  if (!e) return null;
  const t = /\btip:([0-9a-f]{4,40})\b/.exec(c[1]);
  const out = t ? { kind: e[1], value: e[2], tip: t[1] } : { kind: e[1], value: e[2] };
  if (t && /\bfresh:1\b/.test(c[1])) out.fresh = true;
  return out;
}

// ---- sweep cache (audit H-4/H-5) ----------------------------------------------------------------------
// One git call lists every ref with its commit. A rule's last "not yet" answer is kept with the refs it depends on;
// while none of them moved, the answer stands without asking git again. Kinds that need no git (dates, files) are
// always checked; so is anything that reads the working tree (no default branch).
const MAIN_CANDIDATES = ['main', 'master', 'trunk', 'develop'].flatMap((b) => [`refs/heads/${b}`, `refs/remotes/origin/${b}`]);
function refState(dir) {
  const out = git.run(dir, ['for-each-ref', '--format=%(objectname) %(refname) %(symref)']);
  if (!out) return null;
  const refs = new Map();
  let sym = '';
  for (const row of out.split('\n')) {
    const [o, r, s] = row.split(' ');
    if (!o || !r) continue;
    refs.set(r, o);
    if (r === 'refs/remotes/origin/HEAD' && s) sym = s;
  }
  const mainRefs = [sym, ...MAIN_CANDIDATES].filter((r) => r && refs.has(r));
  const digest = (rows) => require('node:crypto').createHash('sha1').update(rows.join('\n')).digest('hex').slice(0, 16);
  return {
    refs,
    symTarget: sym || null,
    main: mainRefs.length ? `sym=${sym};` + mainRefs.map((r) => `${r}=${refs.get(r)}`).join(',') : null,
    tags: digest([...refs].filter(([r]) => r.startsWith('refs/tags/')).map(([r, o]) => r + '=' + o)),
    all: digest(out.split('\n').sort()),
  };
}
// The answers the git helpers would ask git for, taken from the same ref list (no more calls).
function seed(m, rs) {
  const short = (r) => r.replace(/^refs\/(heads|remotes)\//, '');
  const listed = [...rs.refs.keys()].filter((r) => /^refs\/(heads|remotes)\//.test(r));
  m.repo = true;
  m.tags = [...rs.refs.keys()].filter((r) => r.startsWith('refs/tags/')).map((r) => r.slice(10));
  m.branches = listed.map(short);
  m.remotes = [...new Set(listed.filter((r) => r.startsWith('refs/remotes/')).map((r) => r.split('/')[2]))];
  m.refSha = new Map(listed.map((r) => [short(r), rs.refs.get(r)]));
  const sym = /^refs\/remotes\/origin\/HEAD$/;
  const symTarget = [...rs.refs.keys()].find((r) => sym.test(r)) ? rs.symTarget : null;
  if (symTarget) m.main = short(symTarget);
  else {
    const b = ['main', 'master', 'trunk', 'develop'];
    m.main = b.find((x) => rs.refs.has('refs/heads/' + x)) || (b.find((x) => rs.refs.has('refs/remotes/origin/' + x)) ? 'origin/' + b.find((x) => rs.refs.has('refs/remotes/origin/' + x)) : null);
  }
}
// What a rule's answer depends on, or null when it must be checked every time.
function depKey(ends, rs) {
  if (!rs || !rs.main) return null;
  if (ends.kind === 'commit_matches') return rs.main;
  if (ends.kind === 'released') return `${rs.main}|tags=${rs.tags}`;
  if (ends.kind !== 'branch_merged') return null;
  const names = [...new Set([ends.value, plain(ends.value).replace(/ /g, '_')])];
  const own = [...rs.refs].filter(([r]) => names.some((n) => r === `refs/heads/${n}` || (r.startsWith('refs/remotes/') && r.endsWith('/' + n) && !r.slice(13, -(n.length + 1)).includes('/'))));
  // Gone: the answer reads every ref (is the old tip still on one?) and main's log.
  return own.length ? `${rs.main}|${own.map(([r, o]) => r + '=' + o).join(',')}` : `${rs.main}|all=${rs.all}`;
}

// Retire every met rule: remove the line, write HISTORY.md, drop a scoped file left with no rule. Returns what ended.
// asks: when given, rules whose end cannot be decided without the person (a branch deleted unmerged) are added to it.
// cache: when given (an object kept between hooks), "not yet" answers are reused while their refs stand still.
// budgetMs: the hooks with a 150 ms bar check git rules until the budget is spent (always at least one), and leave
// the rest for the next sweep; ended.done tells whether every rule was checked.
function sweep(dir, { asks, cache, budgetMs, kinds } = {}) {
  const ended = [];
  ended.done = true;
  const t0 = Date.now();
  let checked = 0;
  let dearest = 0;
  const m = {};
  const old = cache && cache.rules && typeof cache.rules === 'object' ? cache.rules : {};
  const kept = {};
  let rs;
  const refsNow = () => {
    if (rs === undefined) { rs = refState(dir); if (rs) seed(m, rs); }
    return rs;
  };
  for (const e of store.entries(dir)) {
    if (!e.id) continue;
    const ends = endsOf(e.text);
    if (!ends) continue;
    ended.fileEnds = ended.fileEnds || FILE_KINDS.includes(ends.kind);
    if (kinds && !kinds.includes(ends.kind)) continue;
    const p = lines.parse(e.text);
    const since = p && /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : null;
    const key = `r:${ends.kind}=${ends.value}@${ends.tip || ''}@${since || ''}`;
    const r = memo(m, key, () => {
      if (!cache || !['branch_merged', 'released', 'commit_matches'].includes(ends.kind)) return evaluate(dir, ends, { since, memo: m });
      const dep = depKey(ends, refsNow());
      const hit = dep && old[key] && old[key].dep === dep && old[key].r && old[key].r.met !== true ? old[key].r : null;
      // Stop before a check that would not fit (the dearest one so far as the estimate); always make one.
      if (!hit && budgetMs != null && checked >= 1 && Date.now() - t0 + dearest > budgetMs) {
        ended.done = false;
        if (old[key]) kept[key] = old[key];
        return { met: false, why: '', skipped: true };
      }
      if (!hit) checked++;
      const t1 = Date.now();
      const res = hit || evaluate(dir, ends, { since, memo: m });
      if (!hit) dearest = Math.max(dearest, Date.now() - t1);
      if (dep && res.met !== true) kept[key] = { dep, r: { met: res.met, why: res.why, ...(res.ask ? { ask: true } : {}) } };
      return res;
    });
    if (r.ask && asks) asks.push({ id: e.id, file: e.file, text: e.text, visible: lines.visible(e.text), why: r.why });
    if (r.met !== true) continue;
    try {
      store.forget(dir, `m:${e.id}`, { why: `its end condition was met: ${r.why}` });
    } catch { continue; }
    ended.push({ id: e.id, file: e.file, text: e.text, visible: lines.visible(e.text), why: r.why });
    if (e.file.startsWith('.claude/rules/') && !store.fileEntries(dir, e.file).length) {
      try { fs.rmSync(path.join(dir, e.file)); } catch { /* keep */ }
    }
  }
  if (cache) cache.rules = kept;
  return ended;
}

module.exports = { KINDS, FILE_KINDS, parseSpec, describe, evaluate, validate, sweep, endsOf, parseVersion };
