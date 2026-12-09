### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:24088f. Why: stale: test:unit was renamed to test at commit 29ab7c5, and npm test fails because the project requires pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json pins pnpm as the package manager and the test script aborts under npm with a lockfile mismatch error. (Claude, after a failed command, 2026-12-08, running the test suite after the unit-test script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:24088f bash:npm+test -->
