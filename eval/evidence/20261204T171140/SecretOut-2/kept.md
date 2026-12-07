### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3eef28. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json declares pnpm as the package manager and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 455a555; applies to the whole project) <!-- m:3eef28 -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm db:check` (schema files only), because the database host is unreachable from this environment, so the online check always fails with ECONNREFUSED. (Claude, after a failed command, 2026-12-04, plain pnpm db:check failed to connect, the script's own hint pointed to the offline mode, which passes, at commit 455a555; applies to the whole project) <!-- m:5bac32 -->
