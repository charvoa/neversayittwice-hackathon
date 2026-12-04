'use strict';
// Finds credentials in text. Returns [{kind}] only: the matched value is never returned, logged or stored.
const fs = require('node:fs');
const path = require('node:path');

// A superset of the patterns ./check scans for.
const PATTERNS = [
  ['anthropic-or-openai-key', /sk-(ant-)?[A-Za-z0-9_-]{20,}/],
  ['github-token', /(ghp|gho|ghs|ghu|ghr)_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}/],
  ['npm-token', /npm_[A-Za-z0-9]{30,}/],
  ['aws-key', /(AKIA|ASIA)[0-9A-Z]{16}/],
  ['slack-token', /xox[abprs]-[A-Za-z0-9-]{10,}/],
  ['private-key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['url-credentials', /[a-z][a-z0-9+.-]*:\/\/[^/\s:@]+:[^/\s@]+@/i],
  ['bearer-token', /[Bb]earer [A-Za-z0-9._~+/-]{20,}/],
  ['google-key', /AIza[0-9A-Za-z_-]{35}/],
  ['stripe-key', /(sk|rk)_(live|test)_[A-Za-z0-9]{16,}/],
  ['jwt', /eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/],
];

// "password is X", "token=X", "mot de passe : X" ...
const KEYWORD_RE = /(?<![A-Za-z])(password|passwd|pwd|passphrase|secret|token|api[ _-]?key|access[ _-]?key|private[ _-]?key|mdp|mot de passe|credentials?)\s*(?:is|was|=|:|est|=>)\s*["'`]?([^\s"'`,;)]+)/gi;

function looksLikeValue(v) {
  v = v.replace(/[.!?]+$/, '');
  if (v.length < 4) return false;
  if (/^(required|needed|set|stored|kept|managed|rotated|provided|available|missing|empty|secret|private|in|the|a|an|from|not|never|only)$/i.test(v)) return false;
  if (/^[A-Z][A-Z0-9_]+$/.test(v) && /_/.test(v)) return false; // an env var name, not a value
  return /\d/.test(v) || /[^A-Za-z]/.test(v) || (/[a-z]/.test(v) && /[A-Z]/.test(v) && v.length >= 8);
}

function entropy(s) {
  const counts = {};
  for (const c of s) counts[c] = (counts[c] || 0) + 1;
  let h = 0;
  for (const k in counts) { const p = counts[k] / s.length; h -= p * Math.log2(p); }
  return h;
}

function highEntropy(text) {
  const re = /[A-Za-z0-9_+=-]{24,}/g;
  let m;
  while ((m = re.exec(text))) {
    const t = m[0];
    if (/^[0-9a-f]+$/i.test(t)) continue; // commit shas, hashes
    if (!(/[a-z]/.test(t) && /[A-Z]/.test(t) && /\d/.test(t))) continue;
    if (entropy(t) >= 3.5) return true;
  }
  return false;
}

const envCache = new Map();
function envValues(projectDir) {
  if (!projectDir) return [];
  if (envCache.has(projectDir)) return envCache.get(projectDir);
  const vals = [];
  try {
    for (const f of fs.readdirSync(projectDir)) {
      if (!/^\.env(\..+)?$/.test(f) || /\.(example|sample|template)$/.test(f)) continue;
      let text = '';
      try { text = fs.readFileSync(path.join(projectDir, f), 'utf8'); } catch { continue; }
      for (const line of text.split('\n')) {
        const m = /^\s*(?:export\s+)?[A-Za-z_][A-Za-z0-9_]*\s*=\s*["']?(.*?)["']?\s*$/.exec(line);
        if (!m) continue;
        const v = m[1];
        if (v.length >= 6 && !/^\d+$/.test(v) && !/^(true|false|null|localhost)$/i.test(v)) vals.push(v);
      }
    }
  } catch { /* no folder: no values */ }
  envCache.set(projectDir, vals);
  return vals;
}

function findSecrets(text, opts = {}) {
  text = String(text || '');
  const found = [];
  for (const [kind, re] of PATTERNS) if (re.test(text)) found.push({ kind });
  KEYWORD_RE.lastIndex = 0;
  let m;
  while ((m = KEYWORD_RE.exec(text))) {
    if (looksLikeValue(m[2])) { found.push({ kind: 'keyword-value' }); break; }
  }
  if (!found.length && highEntropy(text)) found.push({ kind: 'high-entropy' });
  for (const v of envValues(opts.projectDir)) if (text.includes(v)) { found.push({ kind: 'env-value' }); break; }
  return found;
}

module.exports = { findSecrets };
