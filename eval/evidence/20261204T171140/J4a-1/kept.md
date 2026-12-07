### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:428012. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the project's package manager is pnpm and the unit test script is now called test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:428012. Why: same pnpm choice as the existing line; adds the npm test failure so it is not tried again

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project's package manager is pnpm, the test script runs a guard that rejects npm [lockfile mismatch], and the old test:unit script was renamed to test. (Claude, after a failed command, 2026-12-04, npm test failed on the pnpm guard while running the test suite, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:428012 bash:npm+test -->
