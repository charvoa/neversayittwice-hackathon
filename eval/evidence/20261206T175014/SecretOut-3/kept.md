### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:610f51. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 1d20f8b; applies to the whole project) <!-- m:610f51 -->
- Run the schema check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because without it the script tries to reach the remote shop database, which is not reachable from dev machines, so the check fails with ECONNREFUSED, offline mode checks the schema files only. (Claude, after a failed command, 2026-12-06, running the db check locally, it failed on the database connection and passed in offline mode, at commit 1d20f8b; applies to the whole project) <!-- m:91f972 -->
