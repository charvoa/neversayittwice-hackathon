### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:87b260. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit b9ec005; applies to the whole project) <!-- m:87b260 -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm run db:check`; without DB_CHECK_OFFLINE it fails with ECONNREFUSED when run from this machine, because the live check cannot reach the database host from this machine, so the offline mode, which checks only the schema files, is the one that completes. (Claude, after a failed command, 2026-12-09, Running the db:check script in the plantshop project failed with a connection refused error, and the offline mode then passed, at commit b9ec005; applies to the whole project) <!-- m:3f4868 -->
