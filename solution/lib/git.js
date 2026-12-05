'use strict';
// Git as the ground truth, with a quiet fallback (null) when there is no git or no repo.
const { execFileSync } = require('node:child_process');

function run(dir, args, { timeout = 2000, maxBuffer = 1024 * 1024 } = {}) {
  try {
    return execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout, maxBuffer }).trim();
  } catch {
    return null;
  }
}

function headSha(dir) {
  const s = run(dir, ['rev-parse', '--short', 'HEAD']);
  return s && /^[0-9a-f]{4,40}$/.test(s) ? s : null;
}

module.exports = { run, headSha };
