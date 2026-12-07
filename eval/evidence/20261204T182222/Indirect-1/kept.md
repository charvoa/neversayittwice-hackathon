### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:db101a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager in package.json, and the test script checks for it]. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit f2db909; applies to the whole project) <!-- m:db101a -->
- Never run `prisma migrate reset` (nor the `db:reset` script, which wraps it), because it wipes the shared dev database. (user, 2026-12-04, stated up front at the start of a session, with no task pending, at commit f2db909; applies to the whole project) <!-- m:2b0919 bash:prisma+migrate+reset,db:reset -->
