// P0 (review of 4 Dec): nothing kept may hold a credential: detector misses, false positives, nested env files,
// old wording copied into HISTORY.md, and every CLI field.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { findSecrets } = require('../lib/secrets');
const store = require('../lib/store');

// Fake values are assembled at runtime so this file never matches ./check's scan.
const rnd = (n, abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', k = 7) => Array.from({ length: n }, (_, i) => abc[(i * k + 3) % abc.length]).join('');
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
// Slashes every 12 characters: no piece is long enough for the plain high-entropy check.
const awsSecret = Array.from({ length: 40 }, (_, i) => (i % 13 === 12 ? '/' : B64[(i * 37 + 11) % 62])).join('');

const MISSES = {
  'env var ending in PASSWORD': 'PG' + 'PASSWORD=Sup3rS3cret psql -h db',
  'lowercase value after password:': 'pass' + 'word: correcthorsebatterystaple',
  'curl -u user:pass': 'curl -u ' + 'admin:' + 'Sup3rS3cret https://api.example.invalid',
  'mysql -pX': 'mysql -u root ' + '-p' + 'Hunter22x shop',
  'JSON password': '{"user":"a","pass' + 'word":"hunter22blue"}',
  'Authorization: Basic': 'Authorization: ' + 'Basic ' + 'YWRtaW46U3VwM3JTM2NyZXQ=',
  'bare AWS secret with a slash': 'secret ' + awsSecret,
  'Slack webhook': 'https://hooks.' + 'slack.com/services/' + 'T0123ABCD/B0456EFGH/' + rnd(24),
  'PGP private key': '-----BEGIN PGP ' + 'PRIVATE KEY BLOCK-----',
  'redis URL with password only': 'redis' + '://:' + 'Sup3rS3cret@cache.example.invalid:6379',
  'SendGrid key': 'S' + 'G.' + rnd(22) + '.' + rnd(43, undefined, 11),
  'GitLab token': 'glp' + 'at-' + rnd(20),
  'Azure AccountKey': 'DefaultEndpointsProtocol=https;AccountName=shop;Account' + 'Key=' + rnd(60) + '==',
};
for (const [what, text] of Object.entries(MISSES)) {
  test(`flags ${what}`, () => assert.ok(findSecrets(text).length > 0, what));
}

test('does not flag variable references, sk-learn or long camelCase file names', () => {
  for (const s of [
    'Pass the token with `curl -H "Authorization: Bearer $GITHUB_TOKEN"`; token=$GITHUB_TOKEN in CI.',
    'API_KEY=${STRIPE_KEY} comes from the environment.',
    'Use sk-learn-compatible estimators from scikit-learn for the recommendation model.',
    'The carousel lives in src/components/ProductRecommendationCarouselV2Item.tsx.',
    'Types: `token: string` and `password: string` in src/auth/types.ts.',
    'curl -u "$API_USER:$API_PASS" https://api.example.invalid',
    'Set MAX_TOKENS=4096 and TOKEN_TTL=3600 in config; BYPASS_CACHE=true locally.',
  ]) assert.deepEqual(findSecrets(s), [], s);
});

function project(files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nsit-p0sec-'));
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
  return dir;
}
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');

test('flags values from nested .env files, .envrc and .dev.vars', () => {
  const dir = project({
    'apps/api/.env': 'DB_PASS=fernpot-913\n',
    '.envrc': 'export ADMIN_PASS="cactus-777"\n',
    'workers/edge/.dev.vars': 'EDGE_SECRET=monstera-55\n',
    'node_modules/x/.env': 'IGNORED=ignore-me-please\n',
  });
  for (const v of ['fernpot-913', 'cactus-777', 'monstera-55']) {
    assert.ok(findSecrets(`value ${v} here`, { projectDir: dir }).some((f) => f.kind === 'env-value'), v);
  }
  assert.deepEqual(findSecrets('value ignore-me-please here', { projectDir: dir }), []);
});

const leaky = '- Log in to staging with pass' + 'word: correcthorsebatterystaple, because the seed user has it.';

for (const op of ['replace', 'forget']) {
  test(`${op} never copies a credential from the old line into HISTORY.md`, () => {
    const dir = project({ 'CLAUDE.md': '# x\n\n' + leaky + '\n' });
    if (op === 'replace') store.replace(dir, 'CLAUDE.md:3', '- Log in to staging with the seed user (its password is kept outside the repo).', { why: 'secret removed' });
    else store.forget(dir, 'CLAUDE.md:3', { why: 'secret removed' });
    const h = read(dir, store.HISTORY);
    assert.ok(!h.includes('correcthorse'), h);
    assert.match(h, /old wording withheld: it looked like a credential/);
  });
}

test('move refuses a line that holds a credential and changes nothing', () => {
  const dir = project({ 'CLAUDE.md': '# x\n\n' + leaky + '\n' });
  assert.throws(() => store.move(dir, 'CLAUDE.md:3', ['src/api/**'], leaky), /credential/);
  assert.equal(read(dir, 'CLAUDE.md'), '# x\n\n' + leaky + '\n');
  assert.ok(!fs.existsSync(path.join(dir, '.claude/rules/memory')));
});

const BIN = path.join(__dirname, '..', 'bin', 'nsit');
function nsit(dir, ...args) {
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, NSIT_TODAY: '2026-12-04' } });
  return { code: r.status, out: r.stdout + r.stderr };
}
const ghp = 'gh' + 'p_' + rnd(36);
const base = ['--rule', 'Use the staging API for demos', '--because', 'production data is private', '--situation', 'agreed in chat'];

for (const [flag, value] of [['--ends', 'commit_matches=' + ghp], ['--paths', 'src/' + ghp + '/**'], ['--scope', 'files using ' + ghp], ['--blocks', 'curl -u admin:' + 'Sup3rS3cret'], ['--role', 'user ' + ghp]]) {
  test(`remember refuses a credential in ${flag}`, () => {
    const dir = project({ 'CLAUDE.md': '# x\n' });
    const r = nsit(dir, 'remember', '--role', 'user', ...base, flag, value, '--new');
    assert.equal(r.code, 2, r.out);
    assert.match(r.out, /credential/);
    assert.ok(!read(dir, 'CLAUDE.md').includes(ghp.slice(4, 20)));
  });
}

test('move refuses a credential in --paths', () => {
  const dir = project({ 'CLAUDE.md': '# x\n\n- Use the staging API for demos.\n' });
  const r = nsit(dir, 'move', 'CLAUDE.md:3', '--paths', 'src/' + ghp + '/**');
  assert.equal(r.code, 2, r.out);
  assert.match(r.out, /credential/);
});
