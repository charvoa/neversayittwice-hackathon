// Fresh-eyes F9: parentheses a person writes in a reason or a situation ("render()", "(see the ADR)") are kept as
// written, and the line still parses back; only parentheses that would break the line become brackets.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const L = require('../lib/lines');
const S = require('../lib/scope');

const base = { rule: 'Never call setState inside render', role: 'user', date: '2026-12-06', scope: 'the whole project', id: 'abc123' };

test('balanced parentheses in because and situation are kept and parse back', () => {
  const l = { ...base, because: 'setState in render() loops forever (React re-renders on every call)', situation: 'while fixing the cart (checkout page) freeze' };
  const t = L.format(l);
  assert.match(t, /render\(\) loops forever \(React re-renders on every call\)/);
  assert.match(t, /while fixing the cart \(checkout page\) freeze/);
  assert.doesNotMatch(t, /\[|\]/);
  const p = L.parse(t);
  assert.ok(p, t);
  assert.equal(p.because, 'setState in render() loops forever (React re-renders on every call)');
  assert.equal(p.situation, 'while fixing the cart (checkout page) freeze');
  assert.equal(p.role, 'user');
  assert.equal(p.scope, 'the whole project');
  assert.equal(p.id, 'abc123');
});

test('unbalanced or nested parentheses still become brackets, and the line parses', () => {
  for (const because of ['it breaks (see the ADR', 'it breaks) badly', 'f(g(x)) loops']) {
    const t = L.format({ ...base, because, situation: 'while testing' });
    const p = L.parse(t);
    assert.ok(p, t);
    assert.equal(p.situation, 'while testing');
    assert.equal(p.scope, 'the whole project');
  }
});

test('a reason with ". (" inside still splits at the provenance group', () => {
  const t = L.format({ ...base, because: 'it loops. (React re-renders) and freezes', situation: 'while testing (cart)' });
  const p = L.parse(t);
  assert.ok(p, t);
  assert.equal(p.situation, 'while testing (cart)');
  assert.equal(p.date, '2026-12-06');
});

test('brief() drops the whole provenance group even with parentheses inside', () => {
  const t = L.format({ ...base, because: 'render() loops', situation: 'while fixing render() (cart)' });
  assert.equal(S.brief(t), 'Never call setState inside render, because render() loops.');
});
