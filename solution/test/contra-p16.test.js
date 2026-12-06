// Session 16, audit B-4: a contradiction outside the known tool families: a token one line rules out and another
// line of the same scope says to use.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { compare } = require('../lib/similarity');

const kind = (a, b) => (compare(a, b) || {}).kind;
const K = (rule, scope = 'the whole project') => `- ${rule}. (user, 2026-12-04, while working; applies to ${scope}) <!-- m:x -->`;

test('B-4: "Never use lodash" vs "Use lodash for deep clones" is a contradiction (both directions)', () => {
  const a = K('Never use lodash, because native methods are enough');
  const b = K('Use lodash for deep clones, because structuredClone misses class instances');
  assert.equal(kind(a, b), 'contradiction');
  assert.equal(kind(b, a), 'contradiction');
});

test('B-4: backticked tokens too: "never `console.log`" vs "use `console.log` for CLI output"', () => {
  assert.equal(kind(K('Never use `console.log` in committed code, because logs go through pino'), K('Use `console.log` for CLI output, because the CLI prints plain text')), 'contradiction');
});

test('B-4: agreeing lines are not a contradiction', () => {
  assert.notEqual(kind(K('Never use lodash, because native methods are enough'), K('Use lodash-es instead of lodash, because it tree-shakes')), 'contradiction');
  assert.notEqual(kind(K('Never use lodash, because native methods are enough'), K('Avoid lodash in new code, because native methods are enough')), 'contradiction');
});

test('B-4: another scope is an exception, not a clash', () => {
  assert.notEqual(kind(K('Never use lodash, because native methods are enough'), K('Use lodash in packages/legacy, because it is everywhere there', 'packages/legacy/**')), 'contradiction');
});

test('B-4: common words are not tokens ("never use default exports" vs "use default values")', () => {
  assert.notEqual(kind(K('Never use default exports, because names drift'), K('Use default values for optional props, because it reads well')), 'contradiction');
});

test('B-4: descriptions are not rules ("a link runs X instead of OpenCode" vs "the steps install OpenCode")', () => {
  assert.notEqual(kind(K('A Mistral link runs the Vibe CLI instead of OpenCode, with its own key'), K('The post-steps install OpenCode with the setup action')), 'contradiction');
});
