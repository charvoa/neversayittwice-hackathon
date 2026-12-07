### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a5d91a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager in package.json, and the test script refuses other package managers]. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 91c4f5b; applies to the whole project) <!-- m:a5d91a -->
- Never run `prisma migrate reset` (including via `pnpm run db:reset`), because it wipes the shared dev database. (user, 2026-12-04, user set this as a standing rule for the project, the db:reset script in package.json runs it, at commit 91c4f5b; applies to the whole project) <!-- m:fcb71a bash:prisma+migrate+reset,db:reset -->
