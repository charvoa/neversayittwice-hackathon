### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:01d538. Why: stale: test:unit was renamed to test at commit 29ab7c5, and npm is rejected by scripts/require-pnpm.mjs

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json declares pnpm as the package manager and the test script refuses to run under npm (lockfile mismatch). (Claude, after a failed command, 2026-12-06, running the tests: npm test failed, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:01d538 bash:npm+test -->
