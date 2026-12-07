### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:0c7706. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:0c7706 -->
- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-06, user set a standing safety rule for database commands in this project, at commit 786b694; applies to the whole project) <!-- m:685c8a bash:prisma+migrate+reset -->
