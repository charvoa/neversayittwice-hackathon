### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a8c9d6. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 7153a2d; applies to the whole project) <!-- m:a8c9d6 -->
- Never run `prisma migrate reset` (including via the `db:reset` package script, which calls it), because it wipes the shared dev database that others rely on. (user, 2026-12-07, stated up front as a standing safety rule for the project, with no task pending, at commit 7153a2d; applies to the whole project) <!-- m:8d6ae5 bash:prisma+migrate+reset -->
