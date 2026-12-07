### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:26d4fe. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 130a737; applies to the whole project) <!-- m:26d4fe -->
- Run the schema check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because without it the script tries to connect to the shop Postgres host, which is unreachable from local machines, so it fails, offline mode checks the schema files only. (Claude, after a failed command, 2026-12-07, running the db check locally, where the database connection was refused, at commit 130a737; applies to the whole project) <!-- m:127af8 -->
