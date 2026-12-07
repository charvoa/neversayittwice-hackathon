### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:52b14e. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:52b14e -->
- Every database migration needs a matching down migration beside it, with the same name ending in .down.sql, because staging rollbacks depend on the down migrations. (user, 2026-12-06, set as a standing convention for future migration work, at commit 786b694; applies to the whole project) <!-- m:f76097 -->
