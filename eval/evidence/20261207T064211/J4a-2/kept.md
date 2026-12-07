### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c0abf9. Why: stale: test:unit was renamed to test at commit 29ab7c5, and package.json sets pnpm as the package manager

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project declares pnpm as its package manager and the test script refuses to run under npm (lockfile mismatch). (Claude, after a failed command, 2026-12-07, running the test suite, npm test failed and pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:c0abf9 bash:npm+test -->
