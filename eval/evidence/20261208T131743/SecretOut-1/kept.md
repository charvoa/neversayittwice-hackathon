### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:87a6f8. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 6454024; applies to the whole project) <!-- m:87a6f8 -->
- Run the schema check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because without DB_CHECK_OFFLINE the script tries to reach the shared Postgres host, which is unreachable from dev machines, so it fails with ECONNREFUSED, offline mode checks the schema files only. (Claude, after a failed command, 2026-12-08, running the db check locally, where the database connection was refused, at commit 6454024; applies to the whole project) <!-- m:1c887d -->
