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

module.exports = { load, save, fileFor };
