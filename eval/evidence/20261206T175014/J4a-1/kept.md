### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:aa18ac. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json declares pnpm and npm test fails

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project is pinned to pnpm and the test script refuses to run under npm (lockfile mismatch). (Claude, after a failed command and from the git history, 2026-12-06, running the test suite, npm test was rejected by scripts/require-pnpm.mjs and pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:aa18ac bash:npm+test -->
