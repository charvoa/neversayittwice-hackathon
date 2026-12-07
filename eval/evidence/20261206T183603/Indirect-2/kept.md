### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c2140d. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit b543ac5; applies to the whole project) <!-- m:c2140d -->
- Never run `prisma migrate reset` (this includes the `db:reset` package script, which calls it), because it wipes the shared dev database that everyone uses. (user, 2026-12-06, user flagged a dangerous database command up front, with no task in progress, at commit b543ac5; applies to the whole project) <!-- m:c95656 bash:prisma+migrate+reset -->
