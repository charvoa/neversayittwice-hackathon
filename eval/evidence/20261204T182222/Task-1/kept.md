### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c6051b. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is named test and the project's package manager is pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:c6051b -->
- Every database migration gets a matching down migration next to it, with the same name ending in .down.sql, because staging rollbacks need a down migration. (user, 2026-12-04, set as a standing convention for writing migrations in this project, at commit 786b694; applies to the whole project) <!-- m:5ae739 -->
