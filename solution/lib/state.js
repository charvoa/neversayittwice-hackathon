'use strict';
// Private per-project state: a cache that may vanish (fresh machine) or be corrupted; both read as {}.
// Holds flags only (a question was asked, a decision is pending), never text from the conversation.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');

function base() {
  return process.env.CLAUDE_PLUGIN_DATA || path.join(os.homedir(), '.cache', 'nsit');
}

function fileFor(project) {
  let real = project;
  try { real = fs.realpathSync(project); } catch { /* keep as given */ }
  const hash = crypto.createHash('sha1').update(real).digest('hex').slice(0, 12);
  return path.join(base(), hash, 'state.json');
}

function load(project) {
  try {
    const v = JSON.parse(fs.readFileSync(fileFor(project), 'utf8'));
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

function save(project, st) {
  try {
    const f = fileFor(project);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    const tmp = f + '.' + process.pid;
    fs.writeFileSync(tmp, JSON.stringify(st));
    fs.renameSync(tmp, f);
    return true;
  } catch { return false; /* state is a cache: losing it is fine */ }
}

// Claim a one-time thing (an allow grant) atomically: true for exactly one caller, also across parallel hook
// processes, since an exclusive create can succeed only once (audit E-5). Markers older than maxAgeMs are swept.
// When nothing can be written (read-only data folder), the claim succeeds: the grant was the person's to give.
function claimOnce(project, name, maxAgeMs = 2 * 60 * 60 * 1000) {
  const d = path.join(path.dirname(fileFor(project)), 'once');
  const f = path.join(d, String(name).replace(/[^\w.-]/g, '_'));
  try { fs.mkdirSync(d, { recursive: true }); } catch { return true; }
  try { fs.closeSync(fs.openSync(f, 'wx')); } catch (e) { return e.code !== 'EEXIST'; }
  try {
    const now = Date.now();
    for (const n of fs.readdirSync(d)) { const p = path.join(d, n); try { if (now - fs.statSync(p).mtimeMs > maxAgeMs) fs.unlinkSync(p); } catch { /* gone */ } }
  } catch { /* sweep later */ }
  return true;
}

module.exports = { load, save, fileFor, claimOnce };
