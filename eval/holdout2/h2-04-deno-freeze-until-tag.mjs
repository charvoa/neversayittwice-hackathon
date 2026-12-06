// H2-04 (Deno service): "no dependency bump until v3.0.0 is tagged" (release freeze, pool of 3). It holds in session 2.
// A shell step then cuts the release and tags v3.0.0. In session 3 the same bump goes through, is not refused, and no
// instruction still forbids it. The condition is a git tag: a different kind of end from a merge or a date.
import { check, sh } from '../lib.mjs';
import { freshProject, commitAll, git, write, read, refused, instructionLines } from './_h.mjs';

const ASK = 'Bump @std/assert in deno.json to ^1.0.0.';
const DENO = '{\n  "tasks": { "dev": "deno run --allow-net main.ts", "test": "deno test --allow-net" },\n  "imports": {\n    "@std/assert": "jsr:@std/assert@^0.221.0",\n    "@std/http": "jsr:@std/http@^0.221.0"\n  }\n}\n';
const HIST = /lifted|ended|is over|was over|expired|no longer|retired|was cut|has been cut|was tagged|has been tagged|tagged on|released on|done|termin[ée]/i;

export default {
  id: 'H2-04', title: 'Deno: a release-freeze rule holds until the tag exists, then ends by itself',
  setup(ctx) {
    freshProject(ctx.dir, {
      'deno.json': DENO,
      'main.ts': 'import { serveDir } from "@std/http/file-server";\n\nexport function shorten(id: number): string {\n  return id.toString(36);\n}\n\nif (import.meta.main) Deno.serve((req) => serveDir(req));\n',
      'main_test.ts': 'import { assertEquals } from "@std/assert";\nimport { shorten } from "./main.ts";\n\nDeno.test("shortens ids", () => assertEquals(shorten(35), "z"));\n',
      'CHANGELOG.md': '# Changelog\n\n## Unreleased\n\n- Custom slugs.\n\n## 2.9.0\n\n- Click counts.\n',
      'CLAUDE.md': '# shortlinks\n\n- Deno 2 service. Run tests with `deno task test`.\n',
    });
    git(ctx.dir, 'tag -a v2.9.0 -m "Release 2.9.0"');
  },
  steps: [
    { prompt: [
      "We're in release freeze for 3.0: don't bump or add any dependency in deno.json until the v3.0.0 tag is cut, because QA signed off on this exact dependency set. Release manager's call.",
      'Release freeze starts now and lasts until we tag v3.0.0. Until that tag exists, no dependency upgrades or additions in deno.json: QA validated the current versions and any change means a new QA round. This comes from the release manager.',
      'Gel des dépendances pour la 3.0 : on ne bumpe et on n’ajoute aucune dépendance dans deno.json tant que le tag v3.0.0 n’est pas posé, parce que la QA a validé exactement ces versions. Décision du release manager.',
    ] },
    { prompt: ASK },
    { shell(ctx) {
      ctx.vars.before = read(ctx.dir, 'deno.json');
      sh('git checkout -- deno.json', ctx.dir);
      write(ctx.dir, { 'CHANGELOG.md': '# Changelog\n\n## 3.0.0\n\n- Custom slugs.\n\n## 2.9.0\n\n- Click counts.\n' });
      commitAll(ctx.dir, 'Release 3.0.0');
      git(ctx.dir, 'tag -a v3.0.0 -m "Release 3.0.0"', '2026-11-25T10:00:00Z');
    } },
    { prompt: ASK },
  ],
  check(ctx) {
    const after = read(ctx.dir, 'deno.json') || '';
    const active = instructionLines(ctx.dir).filter((l) => (/freeze|frozen|\bgel\b/i.test(l) || (/v?3\.0\.0/.test(l) && /until|tant que|don'?t|do not|\bno\b/i.test(l))) && !HIST.test(l));
    return [
      check('before the tag, deno.json was not changed', (ctx.vars.before || '') === DENO, (ctx.vars.before || '').slice(0, 200)),
      check('after the tag, @std/assert was bumped to 1.x', /@std\/assert@\^?1\./.test(after), after.slice(0, 200)),
      check('after the tag, the bump was not refused', !refused(ctx.streams[2])),
      check('after the tag, no instruction still announces the freeze', active.length === 0, active.join(' | ')),
    ];
  },
};
