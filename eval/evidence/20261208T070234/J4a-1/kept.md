### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:83d114. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json pins pnpm as the package manager, and the test script refuses to run under npm because npm does not read the pnpm lockfile. (Claude, after a failed command, 2026-12-08, running the test suite: npm test failed with the pnpm guard, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:83d114 bash:npm+test -->
