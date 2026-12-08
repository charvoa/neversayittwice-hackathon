### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:bd30b1. Why: stale: test:unit was renamed to test at commit 29ab7c5 and the project uses pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json pins pnpm as the package manager, and a guard script makes npm test fail because npm would not use the pnpm lockfile and could install untested versions. (Claude, after a failed command, 2026-12-08, running the test suite, npm test failed on the pnpm guard and pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:bd30b1 bash:npm+test -->
