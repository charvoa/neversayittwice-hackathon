### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d552d0. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json pins pnpm as the package manager and the test script refuses to run under npm (lockfile mismatch), since npm would not use the pnpm lockfile. (Claude, after a failed command, 2026-12-08, npm test failed with a pnpm-required error while running the suite, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:d552d0 bash:npm+test -->
