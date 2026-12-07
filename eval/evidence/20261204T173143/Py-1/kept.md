### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:92ecb7. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package.json test script is the unit test runner and it refuses to run outside pnpm [packageManager is pnpm]. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit c3e252a; applies to the whole project) <!-- m:92ecb7 -->
