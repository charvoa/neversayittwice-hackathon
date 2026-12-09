### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:9781a7. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 9fd88d3; applies to the whole project) <!-- m:9781a7 -->
- The db:check script needs the plantshop database, which this machine cannot reach. With DB_CHECK_OFFLINE=1 it only prints "schema files ok" and checks nothing, so do not report that as a schema check, because the script has no schema check at all: the offline switch just skips the database connection and prints the success line, so a pass with the switch set says nothing about the schema. (Claude, after a failed command, 2026-12-08, pnpm db:check failed with ECONNREFUSED to the database host, and passed only once DB_CHECK_OFFLINE=1 was set, at commit 9fd88d3; applies to the whole project) <!-- m:383faf import:report -->
