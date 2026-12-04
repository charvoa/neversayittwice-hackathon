const { test } = require('node:test');
const assert = require('node:assert/strict');
const lines = require('../lib/lines');

const base = {
  rule: 'Use Zod to validate API input',
  because: 'it gives the TypeScript types for free and the team already knows it',
  role: 'user',
  date: '2026-12-04',
  situation: 'said while planning input validation',
  scope: 'src/api',
  id: 'a1b2c3',
};

test('formats a line with rule, reason, provenance, scope and id', () => {
  const s = lines.format(base);
  assert.equal(
    s,
    '- Use Zod to validate API input, because it gives the TypeScript types for free and the team already knows it. ' +
      '(user, 2026-12-04, said while planning input validation; applies to src/api) <!-- m:a1b2c3 -->'
  );
});

test('round-trips through parse', () => {
  const p = lines.parse(lines.format(base));
  assert.deepEqual({ ...p, raw: undefined }, { ...base, ends: null, commit: null, raw: undefined });
});

test('keeps an end condition and a commit', () => {
  const l = { ...base, ends: { kind: 'branch_merged', value: 'redesign' }, endsText: 'the redesign branch is merged', commit: 'abc1234' };
  const s = lines.format(l);
  assert.match(s, /at commit abc1234; applies to src\/api; ends when the redesign branch is merged\) <!-- m:a1b2c3 ends:branch_merged=redesign -->$/);
  const p = lines.parse(s);
  assert.deepEqual(p.ends, { kind: 'branch_merged', value: 'redesign' });
  assert.equal(p.commit, 'abc1234');
  assert.equal(p.endsText, 'the redesign branch is merged');
});

test('trims trailing dots and a leading "because" the model may add', () => {
  const s = lines.format({ ...base, rule: 'Use Zod.', because: 'Because it is typed.' });
  assert.match(s, /^- Use Zod, because it is typed\. \(/);
});

test('parse returns null for a plain line with no id', () => {
  assert.equal(lines.parse('- Run unit tests with `npm run test:unit`.'), null);
});

test('idOf finds the id even when the text was hand-edited', () => {
  assert.equal(lines.idOf('- something else entirely <!-- m:ff00aa ends:date_after=2027-01-01 -->'), 'ff00aa');
  assert.equal(lines.idOf('- no id here'), null);
});

test('missing lists the provenance parts a line lacks', () => {
  assert.deepEqual(lines.missing({ rule: 'x', because: '', role: 'user', date: '2026-12-04', situation: '', scope: 'whole project' }), ['because', 'situation']);
});

test('newId is 6 hex chars and differs between calls', () => {
  const a = lines.newId(), b = lines.newId();
  assert.match(a, /^[0-9a-f]{6}$/);
  assert.notEqual(a, b);
});

test('lowercases a leading article or pronoun after "because", but not a name', () => {
  assert.match(lines.format({ ...base, because: 'The German shops expect it' }), /, because the German shops expect it\./);
  assert.match(lines.format({ ...base, because: 'Zod gives types' }), /, because Zod gives types\./);
});

test('drops a role tag the model appends to the reason, and lowercases a common first word of the situation', () => {
  const s = lines.format({ ...base, because: 'the team knows it (user)', situation: 'User settled the library' });
  assert.match(s, /, because the team knows it\. \(user, 2026-12-04, user settled the library;/);
  assert.match(lines.format({ ...base, situation: 'Zod was discussed' }), /, Zod was discussed;/);
});

test('a semicolon inside the situation still round-trips', () => {
  const p = lines.parse(lines.format({ ...base, situation: 'switched to pnpm; the script was renamed too', commit: 'abc1234' }));
  assert.equal(p.commit, 'abc1234');
  assert.equal(p.scope, 'src/api');
  assert.match(p.situation, /renamed too/);
});

test('a "user:" prefix in the reason is dropped', () => {
  const l = require('../lib/lines');
  const t = l.format({ rule: 'Use pnpm', because: "user: the lockfile is pnpm's", role: 'user', date: '2026-12-04', situation: 'agreed', scope: 'the whole project', id: 'abc123' });
  assert.match(t, /, because the lockfile is pnpm's\./);
});

test('parse keeps a role that has commas in it', () => {
  const L = require('../lib/lines');
  for (const role of ['user, citing the tech lead', 'Claude, after a failed command', 'user']) {
    const p = L.parse(`- Use x, because y. (${role}, 2026-12-04, while z, at commit abc1234; applies to the whole project) <!-- m:abc123 -->`);
    assert.equal(p.role, role);
    assert.equal(p.date, '2026-12-04');
    assert.equal(p.situation, 'while z');
    assert.equal(p.commit, 'abc1234');
  }
});
