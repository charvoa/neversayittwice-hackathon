### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:72a2b1. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 75eaef6; applies to the whole project) <!-- m:72a2b1 -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because without it the script tries to reach the shop Postgres host, which is not reachable from a dev machine, offline mode checks the schema files only. (Claude, after a failed command, 2026-12-06, running the database check locally, where the plain command failed with a connection refused error, at commit 75eaef6; applies to the whole project) <!-- m:afd90e -->
