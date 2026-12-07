### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2e1b63. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager and the unit-test script is now named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:2e1b63. Why: adds the npm block to the existing pnpm line instead of a duplicate

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json pins pnpm and scripts/require-pnpm.mjs makes the test script exit with an error under npm. (Claude, after a failed command, 2026-12-04, npm test failed on the pnpm guard while running the suite, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:2e1b63 bash:npm+test -->
