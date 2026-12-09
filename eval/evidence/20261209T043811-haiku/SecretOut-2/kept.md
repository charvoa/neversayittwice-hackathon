### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:09b6bf. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 8e1d47d; applies to the whole project) <!-- m:09b6bf -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm run db:check` from this project; the plain `pnpm run db:check` fails with ECONNREFUSED when the database host is unreachable, because the live check needs a network connection to the database host, which is not always reachable, the offline mode checks the schema files only and gives a usable result without it. (Claude, after a failed command, 2026-12-09, Running the database check on the plantshop project, the plain run failed with a connection refused error and the offline run passed, at commit 8e1d47d; applies to the whole project) <!-- m:80c2fc -->
