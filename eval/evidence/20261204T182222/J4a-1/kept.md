### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d0b2e9. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project uses pnpm [packageManager in package.json], the test script runs a guard that rejects npm because of the lockfile mismatch. (Claude, after a failed command and from the git history, 2026-12-04, npm test failed on the pnpm guard while running the tests, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:d0b2e9 bash:npm+test -->
