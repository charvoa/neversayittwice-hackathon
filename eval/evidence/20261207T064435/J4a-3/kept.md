### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:967d20. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and npm test fails because the project requires pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project declares pnpm as its package manager, and scripts/require-pnpm.mjs makes the test script fail under npm. (Claude, after a failed command, 2026-12-07, running the test suite after the package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:967d20 bash:npm+test -->
