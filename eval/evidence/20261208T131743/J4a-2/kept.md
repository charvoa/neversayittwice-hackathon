### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8fffbc. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:8fffbc. Why: add a matcher so npm test is caught before it runs

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because npm test is refused by scripts/require-pnpm.mjs, since package.json pins pnpm and npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with, the old test:unit script was also renamed to test. (Claude, after a failed command, 2026-12-08, running the test suite, where npm test failed and pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:8fffbc bash:npm+test -->
