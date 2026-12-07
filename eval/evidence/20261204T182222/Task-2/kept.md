### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ca6e9c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is called test and the project uses pnpm as its package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:ca6e9c -->
- When writing a database migration, always add a matching down migration next to it, with the same name ending in .down.sql, because staging rollbacks need a down migration for every migration. (user, 2026-12-04, user set a convention for future migrations, no migration work was in progress, at commit 786b694; applies to the whole project) <!-- m:5c31a4 -->
