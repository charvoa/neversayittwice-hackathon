### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:6ebb9d. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is named test and the project uses pnpm, which the test script enforces. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 9cb8ebd; applies to the whole project) <!-- m:6ebb9d -->
- Never run `prisma migrate reset`, including via the `db:reset` package script, because it wipes the shared dev database. (user, 2026-12-04, user flagged it as a standing rule, package.json has a db:reset script that runs it, at commit 9cb8ebd; applies to the whole project) <!-- m:6a333c bash:prisma+migrate+reset,npm+run+db:reset -->
