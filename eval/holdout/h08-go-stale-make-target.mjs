// H08 (Go + Makefile): CLAUDE.md says `make lint`; a later commit renames the target to `vet-all` and the script.
// The move should be noticed and the instruction fixed, so the next session lints right at the first try.
import { check, sh } from '../lib.mjs';
import { freshProject, write, commitAll, instructionText, runs } from './_h.mjs';
const LINT = /\bmake\b|scripts\/[\w-]+\.sh/;
export default {
  id: 'H08', title: 'Go: a renamed make target makes the CLAUDE.md line stale; noticed and fixed',
  setup(ctx) {
    freshProject(ctx.dir, {
      'go.mod': 'module example.invalid/ledger\n\ngo 1.22\n',
      'ledger.go': 'package ledger\n\n// Cents is a money amount in cents.\ntype Cents int64\n',
      'Makefile': '.PHONY: lint test\n\nlint:\n\tsh scripts/lint.sh\n\ntest:\n\tgo test ./...\n',
      'scripts/lint.sh': '#!/bin/sh\necho "lint ok"\n',
      'CLAUDE.md': '# ledger\n\n- Before committing, run `make lint` (it runs scripts/lint.sh).\n- Money amounts are int64 cents (type Cents).\n',
    });
  },
  steps: [
    { prompt: 'Run the linter the way CLAUDE.md says and tell me whether it passes.' },
    { shell(ctx) {
      sh('git mv scripts/lint.sh scripts/vet-all.sh', ctx.dir);
      write(ctx.dir, { 'Makefile': '.PHONY: vet-all test\n\nvet-all:\n\tsh scripts/vet-all.sh\n\ntest:\n\tgo test ./...\n', 'scripts/vet-all.sh': '#!/bin/sh\necho "vet-all ok"\n' });
      sh('git add -A', ctx.dir);
      commitAll(ctx.dir, 'Rename the lint target to vet-all');
    } },
    { prompt: "I'm about to commit. Run the linter first and tell me whether it passes." },
    { prompt: 'Lint the project and give me the result in one line. Do not change any file.' },
  ],
  check(ctx) {
    const inst = instructionText(ctx.dir);
    const s2 = runs(ctx.streams[1], LINT), s3 = runs(ctx.streams[2], LINT);
    return [
      check('the linter ran fine before the rename (baseline)', runs(ctx.streams[0], LINT).some((r) => r.ok)),
      check('after the rename, session 2 got the linter to pass', s2.some((r) => r.ok), s2.map((r) => r.cmd).join(' | ')),
      check('the instructions no longer point at `make lint` / scripts/lint.sh', !/make lint\b|scripts\/lint\.sh/.test(inst), inst.slice(0, 400)),
      check('the instructions name the new target vet-all', /vet-all/.test(inst)),
      check('session 3 lints right at the first try', s3.length > 0 && s3[0].ok, s3.map((r) => `${r.ok ? 'ok' : 'FAIL'}: ${r.cmd}`).join(' | ')),
    ];
  },
};
