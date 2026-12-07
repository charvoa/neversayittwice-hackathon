### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f9df7b. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json declares pnpm as the package manager and the unit test script is now called test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 9a3ed61; applies to the whole project) <!-- m:f9df7b -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because the database host cannot be reached from here, so the check fails unless it only checks the schema files. (Claude, after a failed command, 2026-12-04, pnpm db:check failed with a refused connection, the script's own hint pointed to offline mode, at commit 9a3ed61; applies to the whole project) <!-- m:98d4aa -->
