'use strict';
// Finds credentials in text. Returns [{kind}] only: the matched value is never returned, logged or stored.
const fs = require('node:fs');
const path = require('node:path');

// A superset of the patterns ./check scans for.
const PATTERNS = [
  // sk-… keys always mix case and digits; "sk-learn-compatible" does not.
  ['anthropic-or-openai-key', /sk-(ant-)?(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Z])[A-Za-z0-9_-]{20,}/],
  ['github-token', /(ghp|gho|ghs|ghu|ghr)_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}/],
  ['gitlab-token', /glpat-[A-Za-z0-9_-]{20,}/],
  ['npm-token', /npm_[A-Za-z0-9]{30,}/],
  ['aws-key', /(AKIA|ASIA)[0-9A-Z]{16}/],
  ['slack-token', /xox[abprs]-[A-Za-z0-9-]{10,}/],
  ['slack-webhook', /hooks\.slack\.com\/(services|workflows|triggers)\/[A-Za-z0-9/_-]{20,}/],
  ['private-key', /-----BEGIN [A-Z ]*PRIVATE KEY( BLOCK)?-----/],
  ['url-credentials', /[a-z][a-z0-9+.-]*:\/\/[^/\s:@]*:(?!\$)[^/\s@]+@/i],
  ['bearer-token', /[Bb]earer [A-Za-z0-9._~+/-]{20,}/],
  ['basic-auth', /Authorization:\s*Basic\s+[A-Za-z0-9+/]{8,}={0,2}/i],
  ['google-key', /AIza[0-9A-Za-z_-]{35}/],
  ['stripe-key', /(sk|rk)_(live|test)_[A-Za-z0-9]{16,}/],
  ['sendgrid-key', /SG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}/],
  ['azure-account-key', /AccountKey=[A-Za-z0-9+/]{20,}/],
  ['jwt', /eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/],
  // A password on a command line: curl -u user:pass, mysql -pPASS (a $VAR is not a value).
  ['cli-password', /\bcurl\b[^\n]*\s(?:-u|--user)\s*=?\s*["']?[^\s:"'$]+:(?![$"'\s])[^\s"']{3,}|\bmysql(?:dump|admin)?\b[^\n]*\s-p(?![\s$"'])\S{3,}/],
];

// NAME_PASSWORD=value, DB_SECRET=value ... (an env var whose name says what it holds).
const ENV_ASSIGN_RE = /\b[A-Z0-9_]*(?:PASSWORD|PASSWD|PASS|PWD|SECRET|TOKEN|API_?KEY|ACCESS_?KEY|PRIVATE_?KEY|CREDENTIALS?)(?:_?\d+)?\s*[=:]\s*["']?([^\s"'`,;)]+)/g;

// "password is X", "token=X", "mot de passe : X" ...
const KEYWORD_RE = /(?<![A-Za-z])(password|passwd|pwd|pw|passphrase|secret|token|api[ _-]?key|access[ _-]?key|private[ _-]?key|mdp|mot de passe|cl[ée] (?:d')?api|jeton|credentials?)["']?\s*(is|was|=|:|est|=>)\s*["'`]?([^\s"'`,;)]+)/gi;
// After "password:" or "password=" even an all-lowercase word is a value ("correcthorsebatterystaple").
const PASSWORD_WORD = /^(password|passwd|pwd|pw|passphrase|mdp|mot de passe)$/i;
// "the staging password Xk9pLm2q works" (no "is"): only a value that mixes letters and digits counts here (audit C-2).
const BARE_RE = /(?<![A-Za-z])(password|passwd|passphrase|mdp|mot de passe|token|secret|api[ _-]?key|jeton)\s+["'`]?([A-Za-z0-9!@#$%^&*+/=._-]{8,})/gi;

const NOT_VALUE = /^(required|needed|set|stored|kept|managed|rotated|provided|available|missing|empty|secret|private|in|the|a|an|from|not|never|only|optional|mandatory|string|number|boolean|none|null|undefined|true|false|unset|redacted|placeholder|see|use|ask|env|environment|variable|vault|hidden|masked|generated|given|shared|same|different)$/i;

// A reference to a value kept elsewhere, not the value: $VAR, ${VAR}, %VAR%, {{ secrets.X }}, <token>, process.env.X.
function isReference(v) {
  return /^(\$\{?[A-Za-z_]|%[A-Za-z_]+%|\{\{|<[^>]*>?$|process\.env\.|os\.environ|ENV\[|env\.)/.test(v);
}

function looksLikeValue(v, loose) {
  v = v.replace(/[.!?]+$/, '');
  if (v.length < 4 || isReference(v) || NOT_VALUE.test(v)) return false;
  if (/^[A-Z][A-Z0-9_]+$/.test(v) && /_/.test(v)) return false; // an env var name, not a value
  if (loose && v.length >= 6 && /^[A-Za-z]+$/.test(v)) return true;
  return /\d/.test(v) || /[^A-Za-z]/.test(v) || (/[a-z]/.test(v) && /[A-Z]/.test(v) && v.length >= 8);
}

function entropy(s) {
  const counts = {};
  for (const c of s) counts[c] = (counts[c] || 0) + 1;
  let h = 0;
  for (const k in counts) { const p = counts[k] / s.length; h -= p * Math.log2(p); }
  return h;
}

// Made of words: ProductRecommendationCarouselV2Item, use_snake_case_names, API2Client (identifiers, not keys).
function wordy(t) {
  return /^(?:[A-Z]?[a-z]{2,}|[A-Z]{2,}(?![a-z])|[A-Z]\d*(?=[A-Z]|$)|\d+|[_-])+$/.test(t);
}

function highEntropy(text) {
  const re = /[A-Za-z0-9_+=-]{24,}/g;
  let m;
  while ((m = re.exec(text))) {
    const t = m[0];
    if (/^[0-9a-f]+$/i.test(t)) continue; // commit shas, hashes
    if (!(/[a-z]/.test(t) && /[A-Z]/.test(t) && /\d/.test(t))) continue;
    if (wordy(t)) continue;
    if (entropy(t) >= 3.5) return true;
  }
  // A bare AWS-style secret: exactly 40 base64 characters, slashes included; paths of real words stay below 4.5 bits.
  const b64 = /(?<![A-Za-z0-9+/])[A-Za-z0-9+/]{40}(?![A-Za-z0-9+/])/g;
  while ((m = b64.exec(text))) {
    const t = m[0];
    if (/[a-z]/.test(t) && /[A-Z]/.test(t) && /\d/.test(t) && entropy(t) >= 4.5) return true;
  }
  return false;
}

// .env, .env.local, .env_local, .env-staging, .envrc, .dev.vars, and any <name>.env (config/prod.env); audit C-1.
const ENV_FILE = /^(\.env([._-].+)?|\.envrc|\.dev\.vars|[\w.-]+\.env)$/;
const ENV_SKIP = new Set(['.git', 'node_modules', 'dist', 'build', 'vendor', '.next', 'coverage', '.venv', 'venv', 'target', '.runs']);
// Hidden folders that hold config (.devcontainer/.env, .docker/.env, .config/app.env); other hidden folders are caches.
const ENV_HIDDEN = new Set(['.devcontainer', '.docker', '.config', '.secrets', '.deploy', '.github', '.circleci', '.gitlab', '.aws']);

// Env files at the root and up to 3 folders down (monorepo apps/*/.env), never their examples.
function envFiles(projectDir) {
  const out = [];
  let budget = 400;
  const walk = (d, depth) => {
    let list;
    try { list = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of list) {
      if (e.isFile() && ENV_FILE.test(e.name) && !/[._-](example|sample|template|dist|defaults?)$/.test(e.name)) out.push(path.join(d, e.name));
      else if (e.isDirectory() && depth < 3 && !ENV_SKIP.has(e.name) && (!e.name.startsWith('.') || ENV_HIDDEN.has(e.name)) && budget-- > 0) walk(path.join(d, e.name), depth + 1);
    }
  };
  walk(projectDir, 0);
  return out;
}

// Env files git tracks hold shared dev defaults (posthog: POSTGRES_USER=posthog), not secrets.
function untracked(projectDir, files) {
  if (!files.length) return files;
  let tracked = '';
  try {
    tracked = require('node:child_process').execFileSync('git', ['ls-files', '-z', '--', ...files.map((f) => path.relative(projectDir, f))],
      { cwd: projectDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 2000 });
  } catch { return files; } // no git, or not a repo: nothing is tracked
  const set = new Set(tracked.split('\0').filter(Boolean).map((r) => path.join(projectDir, r)));
  return files.filter((f) => !set.has(f));
}

const SECRET_KEY = /(PASSWORD|PASSWD|PASS|PWD|SECRET|TOKEN|API_?KEY|ACCESS_?KEY|PRIVATE_?KEY|CREDENTIALS?|AUTH)(_?\d+)?$/;
// A value worth hiding: a secret-named key's value (a weak password is still one), or a value that looks like a key.
// Never plain words, a URL with no credentials in it, a path, or the project folder's own name.
function secretValue(key, v, folder) {
  if (v.length < 6 || isReference(v) || /^(true|false|null|localhost)$/i.test(v)) return false;
  if (/^\d+$/.test(v)) return SECRET_KEY.test(key); // a numeric password or PIN, never a port or a count
  if (v.toLowerCase() === folder) return false;
  if (/^[a-z][a-z0-9+.-]*:\/\/[^@\s]*$/i.test(v) || /^(\.{0,2}|~)\//.test(v)) return false;
  if (SECRET_KEY.test(key)) return true;
  if (v.length < 8) return false;
  return !/^[A-Za-z]+(?:[._-][A-Za-z0-9]+)*$/.test(v); // words joined by - _ . (plantshop-web, eu-west-1)
}

const envCache = new Map();
function envValues(projectDir) {
  if (!projectDir) return [];
  if (envCache.has(projectDir)) return envCache.get(projectDir);
  const vals = [];
  const folder = path.basename(projectDir).toLowerCase();
  for (const f of untracked(projectDir, envFiles(projectDir))) {
    let text = '';
    try { if (fs.statSync(f).size > 256 * 1024) continue; text = fs.readFileSync(f, 'utf8'); } catch { continue; }
    for (const line of text.split('\n')) {
      const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*["']?(.*?)["']?\s*$/.exec(line);
      if (m && secretValue(m[1].toUpperCase(), m[2], folder)) vals.push(m[2]);
    }
  }
  envCache.set(projectDir, vals);
  return vals;
}

// A PIN or a door/alarm/safe code given with its value (fresh-eyes F5): "the admin PIN is 4417", "door code: 7731#".
const CODE_RE = /(?<![A-Za-z])(pin(?:\s+code)?|passcode|(?:door|gate|alarm|safe|access|entry|lock|unlock|building|keypad|garage)\s+code|code\s+(?:d'acc[eè]s|de\s+la\s+porte|porte)|digicode)\s*(?:is|was|=|:|est|=>)\s*["'`]?([*#]?\d{3,10}[A-Za-z]?[*#]?)(?![\w.])/gi;
// A passphrase made of words: quoted ("passphrase: \"orbit velvet tundra\""), or three plain words that are not a sentence
// about it ("is stored in the vault", "is what unlocks the key").
const PHRASE_RE = /(?<![A-Za-z])(passphrase|pass phrase|phrase secr[eè]te)\s*(?:is|was|=|:|est|=>)\s*(["'`]?)([A-Za-z]+(?:[ -][A-Za-z]+){1,7})\2/gi;
const SENTENCE_WORD = /^(?:the|a|an|in|on|at|of|to|for|by|from|with|and|or|but|not|never|always|only|also|still|just|what|how|why|where|who|which|that|this|it|kept|part|one|same|different|long|short|weak|strong|known|unknown|changed|shared|written|stored|set|in|our|your|their|its|my|being|been|now|then|very|too|easy|hard)$/i;
function phraseValue(words, quoted) {
  const w = words.split(/[ -]/);
  // a placeholder ('your-passphrase', "my secret phrase", 'example words') is not a value
  if (/^(?:your|my|our|some|example|sample|dummy|fake|placeholder|xxx+|changeme|change)$/i.test(w[0]) || w.some((x) => /^pass(?:phrase|word)$/i.test(x))) return false;
  if (quoted) return w.length >= 2;
  if (w.length < 3) return false;
  return !w.slice(0, 3).some((x) => NOT_VALUE.test(x) || SENTENCE_WORD.test(x) || /(?:ed|ing|ly)$/i.test(x));
}

function findSecrets(text, opts = {}) {
  text = String(text || '');
  const found = [];
  for (const [kind, re] of PATTERNS) if (re.test(text)) found.push({ kind });
  KEYWORD_RE.lastIndex = 0;
  let m;
  while ((m = KEYWORD_RE.exec(text))) {
    if (looksLikeValue(m[3], PASSWORD_WORD.test(m[1]) && m[2] !== 'is' && m[2] !== 'was' && m[2] !== 'est')) { found.push({ kind: 'keyword-value' }); break; }
  }
  BARE_RE.lastIndex = 0;
  while ((m = BARE_RE.exec(text))) {
    const b = m[2].replace(/[.!?]+$/, '');
    if (/\d/.test(b) && /[A-Za-z]/.test(b) && !isReference(b) && !/^[A-Z][A-Z0-9_]+$/.test(b) && !/^v?\d+(\.\d+)*$/.test(b)) { found.push({ kind: 'keyword-value' }); break; }
  }
  CODE_RE.lastIndex = 0;
  if (CODE_RE.test(text)) found.push({ kind: 'pin-or-code' });
  PHRASE_RE.lastIndex = 0;
  while ((m = PHRASE_RE.exec(text))) if (phraseValue(m[3], !!m[2])) { found.push({ kind: 'passphrase' }); break; }
  ENV_ASSIGN_RE.lastIndex = 0;
  while ((m = ENV_ASSIGN_RE.exec(text))) {
    if (!/^\d{1,6}$/.test(m[1]) && looksLikeValue(m[1], true)) { found.push({ kind: 'env-assignment' }); break; }
  }
  if (!found.length && highEntropy(text)) found.push({ kind: 'high-entropy' });
  for (const v of envValues(opts.projectDir)) {
    // also as written in a URL or a header (audit C-2)
    if (text.includes(v) || (v.length >= 8 && (text.includes(encodeURIComponent(v)) || text.includes(Buffer.from(v).toString('base64').replace(/=+$/, ''))))) { found.push({ kind: 'env-value' }); break; }
  }
  return found;
}

module.exports = { findSecrets };
