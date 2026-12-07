### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7a46f7. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is named test and the project uses pnpm as its package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 3493dac; applies to the whole project) <!-- m:7a46f7 -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because the database host is not reachable from this environment, so the check can only verify the schema files offline. (Claude, after a failed command, 2026-12-04, pnpm db:check failed with connection refused, the script offers an offline mode that checks schema files only, at commit 3493dac; applies to the whole project) <!-- m:5266cd -->
