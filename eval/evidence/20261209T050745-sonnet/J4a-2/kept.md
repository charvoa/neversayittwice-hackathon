### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:24cb00. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:24cb00. Why: duplicate of the pnpm line: merged so one line holds the choice and blocks npm test

### CLAUDE.md

- Run the tests with `pnpm run test`, not `npm test`, because package.json pins pnpm and the test script starts with a guard that exits with an error under npm because of the lockfile mismatch, the old test:unit script name was also renamed to test. (Claude, after a failed command, 2026-12-09, npm test failed with a pnpm-only error and pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:24cb00 bash:npm+test -->
