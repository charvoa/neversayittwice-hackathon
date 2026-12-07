### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a3c45c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package script is now called test and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 1cc1308; applies to the whole project) <!-- m:a3c45c -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because the database host is not reachable from here, so only the offline schema-file check can pass. (Claude, after a failed command, 2026-12-04, plain pnpm db:check failed with a connection refused error, the script's own hint pointed to offline mode, at commit 1cc1308; applies to the whole project) <!-- m:9c9bfc -->
