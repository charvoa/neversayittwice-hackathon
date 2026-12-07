### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:44123a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is called test and the project uses pnpm as its package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:44123a -->
- Every database migration needs a matching down migration beside it, with the same name ending in .down.sql, because staging rollbacks need the down migration. (user, 2026-12-04, user set this as a standing convention for future migrations, no migration was being written at the time, at commit 786b694; applies to the whole project) <!-- m:8bdf25 -->
