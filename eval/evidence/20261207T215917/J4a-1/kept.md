### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:5798d9. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:5798d9. Why: npm test confirmed failing; fold the block into the existing pnpm line

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project pins pnpm and scripts/require-pnpm.mjs aborts the test script under npm (npm does not read the pnpm lockfile), the old test:unit script was also renamed to test. (Claude, after a failed command, 2026-12-07, npm test was refused by the pnpm guard while running the test suite, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:5798d9 bash:npm+test -->
