### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:5b1891. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package uses pnpm and its unit-test script is now named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 67352b5; applies to the whole project) <!-- m:5b1891 -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because the database host is unreachable from this environment, so the online check always fails, offline mode checks the schema files only. (Claude, after a failed command, 2026-12-04, plain pnpm db:check failed with ECONNREFUSED, the script's own hint pointed to offline mode, at commit 67352b5; applies to the whole project) <!-- m:e55744 -->
