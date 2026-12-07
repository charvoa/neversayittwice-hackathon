### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f0ef1b. Why: stale: test:unit was renamed to test at commit 29ab7c5, and npm is rejected by scripts/require-pnpm.mjs

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project declares pnpm in package.json and the test script refuses to run under npm (lockfile mismatch). (Claude, after a failed command, 2026-12-07, running the test suite: npm test failed, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:f0ef1b bash:npm+test -->
