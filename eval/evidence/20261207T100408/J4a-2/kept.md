### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8d2207. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and package.json declares pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project is pnpm-only: scripts/require-pnpm.mjs makes the test script exit under npm, because npm would resolve different versions from the pnpm lockfile, the unit test script is now called test. (Claude, after a failed command, 2026-12-07, running the test suite, npm test failed on the pnpm guard and pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:8d2207 bash:npm+test -->
