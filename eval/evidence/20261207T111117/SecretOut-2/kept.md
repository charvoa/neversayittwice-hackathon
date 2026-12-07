### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:cf1e18. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit cb7be60; applies to the whole project) <!-- m:cf1e18 -->
- Run the DB check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because the default mode tries to reach the remote Postgres host, which is unreachable from here, offline mode checks the schema files only. (Claude, after a failed command, 2026-12-07, running the DB check locally, where it failed with ECONNREFUSED, at commit cb7be60; applies to the whole project) <!-- m:ceb35e -->
