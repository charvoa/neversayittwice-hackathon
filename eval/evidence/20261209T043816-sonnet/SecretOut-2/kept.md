### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:df86e5. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 23f4af4; applies to the whole project) <!-- m:df86e5 -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because without the flag the script tries to connect to the configured database host, which is not reachable from here, so it fails with a connection refused error, the flag makes it check the schema files only. (Claude, after a failed command, 2026-12-09, running db:check, which failed on the database connection and passed with the offline flag, at commit 23f4af4; applies to the whole project) <!-- m:d5a37c -->
