// Session 16, concern 5: "Instead:" offers only what the line names as the way to go, and never a path as a thing to use.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const g = require('../lib/guard');

const alt = (rule) => { const m = g.matchersOf({ file: 'CLAUDE.md', line: 1, text: '- ' + rule }, '/nonexistent'); return g.alternative(m, '/nonexistent'); };

test('concern 5: a noun "run" ("agent run UI") is not a cue; a described path is not offered', () => {
  const a = alt('`products/posthog_ai/frontend` is the agent run UI, consumed by `scenes/max`; it must never import `scenes/max`.');
  assert.doesNotMatch(a, /products\/posthog_ai\/frontend|scenes\/max/);
});

test('concern 5: a path the line points to is named as such, not as a thing to use', () => {
  const a = alt('Do not call the API directly from components; use `src/lib/http.ts`.');
  assert.match(a, /`src\/lib\/http\.ts`/);
  assert.doesNotMatch(a, /^use `src/);
});

test('concern 5: commands and tools are still offered as the thing to use', () => {
  assert.equal(alt('Never use `npm`, use `pnpm`.'), 'use `pnpm`');
  assert.match(alt('Never edit `generated/` by hand; change `schema.prisma` and run `pnpm gen`.'), /`pnpm gen`/);
  assert.match(alt('Never use `moment`; use `date-fns` instead.'), /use `date-fns`/);
  assert.match(alt('Default to `package foo_test` and test through the exported API; never add an `export_test.go` shim.'), /^use `package foo_test`/);
  assert.match(alt('Never run `make deploy` locally; deploys go through `scripts/deploy.sh`.'), /`scripts\/deploy\.sh`/);
});

test('concern 5: a backticked word far from the cue is not offered', () => {
  const a = alt('Never run `prisma migrate reset`: it wipes the database that `docker compose` starts for the whole team.');
  assert.doesNotMatch(a, /docker compose/);
});
