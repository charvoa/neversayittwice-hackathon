### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1d0f1e. Why: stale: test:unit was renamed to test at commit 29ab7c5, and package.json declares pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project declares pnpm as its package manager in package.json and the test script refuses to run under npm because of a lockfile mismatch. (Claude, after a failed command, 2026-12-07, running the test suite after npm test was rejected and the documented command no longer matched package.json, at commit 786b694; applies to the whole project) <!-- m:1d0f1e bash:npm+test -->
