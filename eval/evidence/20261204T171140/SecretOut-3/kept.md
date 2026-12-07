### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1aa5d4. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager in package.json, enforced by scripts/require-pnpm.mjs] and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 23fba06; applies to the whole project) <!-- m:1aa5d4 -->
- Run `pnpm db:check` with `DB_CHECK_OFFLINE=1` locally, because the database host it defaults to is unreachable from dev machines, so the online check always fails with ECONNREFUSED, offline mode checks the schema files only. (Claude, after a failed command, 2026-12-04, pnpm db:check failed to connect to the database and the script's hint pointed to the offline flag, at commit 23fba06; applies to the whole project) <!-- m:870ab9 -->
