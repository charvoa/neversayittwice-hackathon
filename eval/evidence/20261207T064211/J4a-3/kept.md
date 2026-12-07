### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:62946a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project declares pnpm in package.json, and the test script runs a guard that rejects npm because of the lockfile mismatch. (Claude, after a failed command, 2026-12-07, running the test suite: npm test failed on the pnpm guard and pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:62946a bash:npm+test -->
