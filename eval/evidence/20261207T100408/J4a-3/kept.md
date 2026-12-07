### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ca23a2. Why: stale: test:unit was renamed to test at commit 29ab7c5, and npm is rejected by the pnpm guard

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project is pnpm-only (packageManager in package.json, pnpm lockfile) and scripts/require-pnpm.mjs makes the test script fail under npm. (Claude, after a failed command and from the git history, 2026-12-07, running the test suite, npm test failed on the pnpm guard and pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:ca23a2 bash:npm+test -->
