### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8c407f. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:8c407f. Why: add the npm test failure to the same pnpm line so it is enforced

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json pins pnpm and scripts/require-pnpm.mjs makes `npm test` exit with an error, npm also ignores the pnpm lockfile, so it would install untested versions. (Claude, after a failed command, 2026-12-08, running the test suite: npm test was refused by the pnpm guard script, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:8c407f bash:npm+test -->
