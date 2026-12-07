### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a398d0. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the test script is named test and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:a398d0 -->
- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-04, user set a standing rule about database commands, with no task in progress, at commit 786b694; applies to the whole project) <!-- m:9e147e bash:prisma+migrate+reset -->
