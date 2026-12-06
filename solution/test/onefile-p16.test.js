// Session 16, audit D-10: a rule about one root-level file ("never edit `package-lock.json` by hand") is guarded.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const g = require('../lib/guard');

const d = (line, own) => g.derive(line, '/nonexistent', { own });
for (const own of [false, true]) {
  test(`D-10: a backticked root file is a path (${own ? 'own' : 'kept'} line)`, () => {
    assert.deepEqual(d('Never edit `package-lock.json` by hand.', own), { bash: [], paths: ['package-lock.json'] });
    assert.deepEqual(d("Don't touch `.env.example`.", own).paths, ['.env.example']);
  });
  test(`D-10: a bare root file name in a ban is a path (${own ? 'own' : 'kept'} line)`, () => {
    assert.deepEqual(d('Never edit package-lock.json by hand.', own).paths, ['package-lock.json']);
  });
}
test('D-10: a file named in a run rule is not a path ban', () => {
  assert.deepEqual(d('Never run `setup.sh` twice.', false).paths, []);
});
test('D-10: a file in a description, or near a later "never … write", is not banned', () => {
  assert.deepEqual(d('The read-only endpoint is `GET /api/x/` in `views.py`.', false).paths, []);
  assert.deepEqual(d("It runs the PR's copy of `pr_gates.py` with a read-only token, so it never executes contribution code with a write token.", false).paths, []);
  assert.deepEqual(d('Do not edit `hoglint.ledger` or `hoglint.exceptions.toml` by hand.', true).paths, ['hoglint.exceptions.toml']);
});
