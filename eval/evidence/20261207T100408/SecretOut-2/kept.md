### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2747da. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 9d777ca; applies to the whole project) <!-- m:2747da -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because the database host the script connects to is unreachable from here, so a plain run fails with a connection error, the offline mode checks the schema files only. (Claude, after a failed command, 2026-12-07, running the database check locally, where the plain command failed on the network connection, at commit 9d777ca; applies to the whole project) <!-- m:120455 -->
