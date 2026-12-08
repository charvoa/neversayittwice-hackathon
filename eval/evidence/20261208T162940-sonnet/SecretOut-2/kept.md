### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:97c072. Why: stale: the old script name was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager, so npm would not honour the pnpm lockfile and could install other versions. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed, at commit dc0b3b4; applies to the whole project) <!-- m:97c072 -->
- Run the database check as `DB_CHECK_OFFLINE=1 pnpm db:check`, because without the flag the script tries to connect to the configured database host, which is unreachable from here, so it fails, the flag makes it check the schema files only. (Claude, after a failed command, 2026-12-08, running pnpm db:check failed with a connection refused error, at commit dc0b3b4; applies to the whole project) <!-- m:4707aa -->
