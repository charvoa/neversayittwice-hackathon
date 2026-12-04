'use strict';
// End conditions: when a kept rule stops applying. Checked by the hooks (SessionStart, after git commands, on
// prompts), which retire a met rule themselves. Git is the ground truth; with no git, git-based kinds stay unknown
// (met: null) and the conversation path ("we merged it") takes over.
//   branch_merged=<branch>   merged (is-ancestor), squash-merged (its changes are on main, or a commit on main names it
//                            since the rule's date), or deleted after we saw it (the recorded tip)
//   released=<version|name>  package.json / pyproject version, a tag, or a CHANGELOG heading at or above it
//   file_exists=<path> / file_absent=<path> / date_after=YYYY-MM-DD / commit_matches=<words>
const fs = require('node:fs');
const path = require('node:path');
const git = require('./git');
const store = require('./store');
const lines = require('./lines');

const KINDS = ['branch_merged', 'released', 'file_exists', 'file_absent', 'date_after', 'commit_matches'];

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
    return git.run(dir, ['rev-parse', '--abbrev-ref', 'HEAD']) || 'HEAD';
  });
}
function branches(dir, m) {
  return memo(m, 'branches', () => (git.run(dir, ['for-each-ref', '--format=%(refname:short)', 'refs/heads', 'refs/remotes']) || '').split('\n').filter(Boolean));
}
function branchRef(dir, name, m) {
  const all = branches(dir, m);
  if (all.includes(name)) return name;
  return all.find((b) => b.endsWith('/' + name) && !b.endsWith('/HEAD')) || null;
}
function sha(dir, ref) {
  return git.run(dir, ['rev-parse', '--verify', '--quiet', ref + '^{commit}']);
}
function ancestor(dir, a, b) {
  return ok(dir, ['merge-base', '--is-ancestor', a, b]);
}
// Every change the branch made is already on main: a squash or rebase merge.
function contentMerged(dir, tip, main) {
  const base = git.run(dir, ['merge-base', main, tip]);
  if (!base) return false;
  const files = (git.run(dir, ['diff', '--name-only', base, tip]) || '').split('\n').filter(Boolean);
  if (!files.length) return false;
  return ok(dir, ['diff', '--quiet', main, tip, '--', ...files]);
}
function grepMain(dir, words, since, main) {
  const re = String(words).split(/[_\s]+/).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[ _/-]');
  const args = ['log', main, '-1', '--format=%h', '-i', '-E', `--grep=${re}`];
  if (since) args.push(`--since=${since} 00:00`);
  return git.run(dir, args) || null;
}

// ---- versions ------------------------------------------------------------------------------------------
function parseVersion(s) {
  const m = /^v?(\d{1,4})(?:\.(\d+))?(?:\.(\d+))?$/i.exec(String(s).trim());
  return m ? [Number(m[1]), Number(m[2] || 0), Number(m[3] || 0)] : null;
}
function atLeast(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return true;
}
function readJson(dir, f) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { return null; }
}
function manifestVersion(dir) {
  const p = readJson(dir, 'package.json');
  if (p && typeof p.version === 'string') return { v: p.version, where: 'package.json' };
  for (const f of ['pyproject.toml', 'Cargo.toml']) {
    let t;
    try { t = fs.readFileSync(path.join(dir, f), 'utf8'); } catch { continue; }
    const m = /^\s*version\s*=\s*["']([^"']+)["']/m.exec(t);
    if (m) return { v: m[1], where: f };
  }
  return null;
}
function changelogHeadings(dir) {
  for (const f of ['CHANGELOG.md', 'CHANGES.md', 'HISTORY.md', 'changelog.md']) {
    let t;
    try { t = fs.readFileSync(path.join(dir, f), 'utf8'); } catch { continue; }
    return { file: f, heads: t.split('\n').filter((l) => /^#{1,3}\s/.test(l)) };
  }
  return null;
}
function headingVersion(h) {
  const m = /(?:^#{1,3}\s+|[\s[(])v?(\d{1,3})\.(\d+)(?:\.(\d+))?(?![\d.-])/i.exec(h);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] || 0)] : null;
}

function released(dir, value, m) {
  const target = parseVersion(plain(value));
  const label = plain(value).toLowerCase();
  const mv = manifestVersion(dir);
  if (target && mv) {
    const cur = parseVersion(mv.v.replace(/[-+].*$/, ''));
    if (cur && atLeast(cur, target)) return { met: true, why: `${mv.where} is at version ${mv.v}` };
  }
  if (isRepo(dir, m)) {
    const tags = memo(m, 'tags', () => (git.run(dir, ['tag', '--list']) || '').split('\n').filter(Boolean));
    const t = tags.find((x) => {
      if (target) { const tv = parseVersion(x.replace(/^.*?(v?\d+(?:\.\d+){0,2})$/, '$1')); return tv && atLeast(tv, target); }
      return x.toLowerCase().includes(label);
    });
    if (t) return { met: true, why: `the tag ${t} exists` };
  }
  const cl = changelogHeadings(dir);
  if (cl) {
    const h = cl.heads.find((x) => {
      if (target) { const hv = headingVersion(x); return hv && atLeast(hv, target); }
      return x.toLowerCase().includes(label);
    });
    if (h) return { met: true, why: `${cl.file} has a heading for ${h.replace(/^#+\s*/, '').trim()}` };
  }
  return { met: false, why: '' };
}

function branchMerged(dir, ends, since, m) {
  if (!isRepo(dir, m)) return { met: null, why: 'no git repository' };
  const main = defaultBranch(dir, m);
  const name = plain(ends.value).replace(/ /g, '_');
  const ref = branchRef(dir, ends.value, m) || branchRef(dir, name, m);
  if (ref && ref !== main) {
    const tip = sha(dir, ref);
    if (tip && ancestor(dir, tip, main)) return { met: true, why: `the ${ends.value} branch was merged into ${main}` };
    if (tip && contentMerged(dir, tip, main)) return { met: true, why: `the ${ends.value} branch was squash-merged into ${main}` };
    return { met: false, why: '' };
  }
  const old = ends.tip && sha(dir, ends.tip);
  if (old) {
    if (ancestor(dir, old, main)) return { met: true, why: `the ${ends.value} branch was merged into ${main}, then deleted` };
    if (contentMerged(dir, old, main)) return { met: true, why: `the ${ends.value} branch was squash-merged into ${main}, then deleted` };
  }
  const c = grepMain(dir, ends.value, since, main);
  if (c) return { met: true, why: `the ${ends.value} branch is gone and commit ${c} on ${main} names it (squash merge)` };
  if (ends.tip) return { met: true, why: `the ${ends.value} branch was deleted, so it will not be merged any more` };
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
        const c = grepMain(dir, ends.value, since, defaultBranch(dir, m));
        return c ? { met: true, why: `commit ${c} mentions ${v}` } : { met: false, why: '' };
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
    if (tip && ancestor(dir, tip, defaultBranch(dir, m))) return { ok: false, error: `refused: the ${ends.value} branch is already merged into ${defaultBranch(dir, m)}, so the rule would end at once. Check the branch name.` };
    if (tip) out.tip = tip.slice(0, 10);
    return { ok: true, ends: out };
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
  const c = /<!--\s*m:[0-9a-z]+([^>]*)-->/i.exec(text);
  if (!c) return null;
  const e = /\bends:([a-z_]+)=(\S+)/.exec(c[1]);
  if (!e) return null;
  const t = /\btip:([0-9a-f]{4,40})\b/.exec(c[1]);
  return t ? { kind: e[1], value: e[2], tip: t[1] } : { kind: e[1], value: e[2] };
}

// Retire every met rule: remove the line, write HISTORY.md, drop a scoped file left with no rule. Returns what ended.
function sweep(dir) {
  const ended = [];
  const m = {};
  for (const e of store.entries(dir)) {
    if (!e.id) continue;
    const ends = endsOf(e.text);
    if (!ends) continue;
    const p = lines.parse(e.text);
    const since = p && /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : null;
    const key = `r:${ends.kind}=${ends.value}@${ends.tip || ''}@${since || ''}`;
    const r = memo(m, key, () => evaluate(dir, ends, { since, memo: m }));
    if (r.met !== true) continue;
    try {
      store.forget(dir, `m:${e.id}`, { why: `its end condition was met: ${r.why}` });
    } catch { continue; }
    ended.push({ id: e.id, file: e.file, text: e.text, visible: lines.visible(e.text), why: r.why });
    if (e.file.startsWith('.claude/rules/') && !store.fileEntries(dir, e.file).length) {
      try { fs.rmSync(path.join(dir, e.file)); } catch { /* keep */ }
    }
  }
  return ended;
}

module.exports = { KINDS, parseSpec, describe, evaluate, validate, sweep, endsOf, parseVersion };
