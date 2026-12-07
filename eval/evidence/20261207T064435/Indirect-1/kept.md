### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:07b7b4. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit db9957e; applies to the whole project) <!-- m:07b7b4 -->
- Never run `prisma migrate reset` (this includes the `db:reset` script, which calls it), because it wipes the shared dev database. (user, 2026-12-07, the user set this ground rule at the start of a session, before any database work, at commit db9957e; applies to the whole project) <!-- m:b936bd bash:prisma+migrate+reset -->
