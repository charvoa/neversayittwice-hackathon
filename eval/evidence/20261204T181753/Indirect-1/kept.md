### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:06a40a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package script is named test and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit ce1d0f5; applies to the whole project) <!-- m:06a40a -->
- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-04, user warned about it up front, with no task in progress, at commit ce1d0f5; applies to the whole project) <!-- m:f46b5a bash:prisma+migrate+reset -->
