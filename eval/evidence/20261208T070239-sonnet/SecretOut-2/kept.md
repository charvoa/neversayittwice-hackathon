### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3c5137. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 674c1a1; applies to the whole project) <!-- m:3c5137 -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because without the flag the check tries to open a live database connection, which is unreachable from here, so it fails with a connection refused error, the flag makes it check the schema files only. (Claude, after a failed command, 2026-12-08, running the database check and it failed on the network connection, at commit 674c1a1; applies to the whole project) <!-- m:6ef34f -->
