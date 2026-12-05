// Session 11: env values count as secrets only from untracked or git-ignored env files, and only when they look
// secret (posthog's tracked dev .env made the word "posthog" a credential, so `nsit remember` was refused).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { findSecrets } = require('../lib/secrets');

Object.assign(process.env, { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t.invalid', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t.invalid' });
function put(dir, file, text) { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), text); }
function git(dir, ...args) { return execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
const hit = (dir, v) => findSecrets(`the value ${v} here`, { projectDir: dir }).some((f) => f.kind === 'env-value');

test('a tracked env file holds shared dev defaults, not secrets; an untracked or ignored one does', () => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-sec6-')));
  const dir = path.join(root, 'shop'); fs.mkdirSync(dir);
  put(dir, '.env', 'SECRET_KEY=Zq81kLm0pQ2x\nPOSTGRES_PASSWORD=devpass-tracked\n');
  put(dir, '.gitignore', '.env.local\n');
  git(dir, 'init', '-q', '-b', 'main'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'init');
  put(dir, '.env.local', 'STRIPE=Pk29xLq0Zm4w\n');
  put(dir, 'apps/api/.env', 'X_TOKEN_VALUE=Hh7d2kQ9xZ\n'); // untracked, not ignored
  assert.equal(hit(dir, 'Zq81kLm0pQ2x'), false, 'tracked');
  assert.equal(hit(dir, 'devpass-tracked'), false, 'tracked, even with a secret-looking key');
  assert.equal(hit(dir, 'Pk29xLq0Zm4w'), true, 'ignored');
  assert.equal(hit(dir, 'Hh7d2kQ9xZ'), true, 'untracked');
});

test('plain words, URLs without credentials, paths, ports and the folder name are not secrets', () => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-sec6-')));
  const dir = path.join(root, 'plantshop'); fs.mkdirSync(dir);
  put(dir, '.env', 'APP_NAME=plantshop-web\nDB_NAME=greenhouse\nDATABASE_URL=postgres://localhost:5432/greenhouse\n' +
    'API_HOST=http://localhost:8000\nDATA_DIR=./data/cache\nREGION=eu-west-1\nPOSTGRES_PASSWORD=plantshop\nPOSTGRES_USER=greenhouse\n' +
    'SESSION_SALT=a8Kd02nQxW\nADMIN_PASSWORD=mysecretpassword\n');
  for (const v of ['plantshop-web', 'greenhouse', 'postgres://localhost:5432/greenhouse', 'http://localhost:8000', './data/cache', 'eu-west-1', 'plantshop']) {
    assert.equal(hit(dir, v), false, v);
  }
  assert.equal(hit(dir, 'a8Kd02nQxW'), true, 'secret-shaped');
  assert.equal(hit(dir, 'mysecretpassword'), true, 'a weak password is still a password');
});
