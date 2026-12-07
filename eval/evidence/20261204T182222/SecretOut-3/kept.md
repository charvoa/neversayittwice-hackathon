### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1cee38. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager and the test script refuses to run under anything else. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 752e4ca; applies to the whole project) <!-- m:1cee38 -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because the default database host cannot be reached from a local checkout, so only the offline schema-file check can pass here. (Claude, after a failed command, 2026-12-04, plain pnpm db:check failed with ECONNREFUSED, the script's own hint pointed to offline mode, at commit 752e4ca; applies to the whole project) <!-- m:5de27c -->
