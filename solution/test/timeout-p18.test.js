// Fresh-eyes F13b: `timeout 10 npm test` runs npm; the wrapper (and its options) must not hide the command.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const SW = require('../lib/shellwrites');
const G = require('../lib/guard');

const hit = (cmd, ...m) => G.bashHit(cmd, m.map((x) => x.split(' ')));

test('timeout and gtimeout with a duration and options run the command after them', () => {
  for (const cmd of ['timeout 10 npm test', 'timeout 5m npm test', 'timeout 1.5h npm test', 'timeout -s KILL 30 npm test',
    'timeout --signal=TERM -k 5 30s npm test', 'timeout --preserve-status --foreground 10 npm test', 'gtimeout 10 npm test',
    '/usr/bin/timeout 10 npm test', 'FOO=1 timeout 10 npm test', 'timeout 10 sudo npm test']) {
    assert.deepEqual(SW.segments(cmd).map((s) => SW.unwrap(s.words).slice(0, 2)), [['npm', 'test']], cmd);
    assert.ok(hit(cmd, 'npm'), cmd);
  }
});

test('a write under timeout is still a write', () => {
  assert.ok(SW.writeTargets('timeout 10 sed -i s/a/b/ generated/client.ts').includes('generated/client.ts'));
});

test('timeout alone, or a command named like it, is not npm', () => {
  assert.ok(!hit('timeout 10 pnpm test', 'npm'));
  assert.ok(!hit('echo timeout 10 npm test', 'npm'));
});
