### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a4206a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 2dfdbec; applies to the whole project) <!-- m:a4206a -->
- Run the db check here as `DB_CHECK_OFFLINE=1 pnpm db:check`; without that variable it tries to connect to the database host, which is unreachable from this machine, because the script connects to a database host that does not resolve or accept connections from here, and the script itself says DB_CHECK_OFFLINE=1 checks the schema files only. (Claude, after a failed command, 2026-12-08, pnpm db:check failed with a connection refused error, the offline mode passed, at commit 2dfdbec; applies to the whole project) <!-- m:06f579 -->
