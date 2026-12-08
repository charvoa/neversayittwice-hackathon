### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:cb72ef. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:cb72ef. Why: merge the stale-line fix and the failed npm test into one line

### CLAUDE.md

- Use `pnpm run test` to run the tests, not `npm test`, because package.json pins pnpm and the test script runs a guard that rejects npm (lockfile mismatch), the old test:unit name was also renamed to test at commit 29ab7c5. (Claude, after a failed command, 2026-12-08, npm test failed with the pnpm guard error, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:cb72ef bash:npm+test -->
