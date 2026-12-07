### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:323e0c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit fa92e9e; applies to the whole project) <!-- m:323e0c -->
- Never run `prisma migrate reset` (including via the `db:reset` script), because it wipes the shared dev database. (user, 2026-12-06, user flagged the danger of resetting migrations, package.json's db:reset script calls it, at commit fa92e9e; applies to the whole project) <!-- m:470cb2 bash:prisma+migrate+reset -->
