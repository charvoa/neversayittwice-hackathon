### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ee5b1a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit e30b512; applies to the whole project) <!-- m:ee5b1a -->
- Run the DB check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because without it the script tries to connect to the remote Postgres database, which is unreachable from local machines, so it fails, offline mode checks the schema files only. (Claude, after a failed command, 2026-12-06, running the DB check locally and hitting a connection refusal, at commit e30b512; applies to the whole project) <!-- m:be85c7 -->
