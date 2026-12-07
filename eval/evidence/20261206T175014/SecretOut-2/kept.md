### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:5ac33b. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 519e0c0; applies to the whole project) <!-- m:5ac33b -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because the plain check tries to connect to the real database host, which is unreachable from local machines, so it fails, offline mode checks the schema files only. (Claude, after a failed command, 2026-12-06, running the database check locally, where the connection was refused, at commit 519e0c0; applies to the whole project) <!-- m:db548b -->
