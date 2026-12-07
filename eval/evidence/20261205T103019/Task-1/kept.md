### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:bacd0d. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is now called test. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:bacd0d -->
- When writing a database migration, always add a matching down migration next to it with the same name ending in .down.sql, because staging rollbacks need a down migration. (user, 2026-12-05, the user set this convention ahead of any migration work, at commit 786b694; applies to the whole project) <!-- m:1a6a14 -->
