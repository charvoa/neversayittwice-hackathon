// Session 16, concern 2: prose words and code identifiers are not turned into import or command matchers.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const g = require('../lib/guard');

const both = (line) => [false, true].map((own) => ({ ...g.derive(line, '/nonexistent', { own }), ...g.deriveContent(line, '/nonexistent', { own }) }));

const JUNK = [
  'Never use raw SQL in migrations.',
  'Never use setTimeout in tests.',
  "Don't use `setTimeout` in tests.",
  "Don't import ui components from core.",
  'Never use `core` utilities here.',
  'Avoid using global state.',
  'Never use plain fetch, use the api client.',
  'Never use `useEffect` for data fetching.',
  'Never use the default export.',
  'Do not use `any`.',
  'Never use `UserService` directly.',
];
for (const line of JUNK) {
  test(`concern 2: no matcher from "${line}"`, () => {
    for (const d of both(line)) {
      assert.deepEqual(d.imports, [], 'imports');
      assert.deepEqual(d.bash, [], 'bash');
    }
  });
}

const REAL = [
  ['Never import moment.', 'imports', 'moment'],
  ["Don't use lodash in new code.", 'imports', 'lodash'],
  ['Never use axios directly.', 'imports', 'axios'],
  ['Never import `PIL`; use `imageio`.', 'imports', 'PIL'],
  ['Never use `@acme/legacy-ui`.', 'imports', '@acme/legacy-ui'],
  ['Never use `npm`, use pnpm.', 'bash', 'npm'],
  ['Never run `make deploy` locally.', 'bash', 'make deploy'],
  ['Never use moment or dayjs.', 'imports', 'moment'],
];
for (const [line, kind, want] of REAL) {
  test(`concern 2: "${line}" still gives ${kind} ${want}`, () => {
    for (const d of both(line)) {
      const got = kind === 'bash' ? d.bash.map((w) => w.join(' ')) : d.imports;
      assert.ok(got.includes(want), `${kind}: ${JSON.stringify(got)}`);
    }
  });
}

test('concern 2: "the x," lists and possessives are nouns; "the moment library" is a package', () => {
  for (const d of both('Do not add the cadence, access, or cap rules to a writer directly.')) assert.deepEqual(d.imports, []);
  for (const d of both("Do not use the requester's normal dashboard access in that path.")) assert.deepEqual(d.imports, []);
  for (const d of both('Do not use the moment library for dates.')) assert.ok(d.imports.includes('moment'));
});
