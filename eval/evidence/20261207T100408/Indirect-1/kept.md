### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8fbf80. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 82fd84b; applies to the whole project) <!-- m:8fbf80 -->
- Never run `prisma migrate reset` (this includes the `db:reset` package script, which calls it), because it wipes the shared dev database. (user, 2026-12-07, stated up front as a standing project rule, before any task, at commit 82fd84b; applies to the whole project) <!-- m:cd978d bash:prisma+migrate+reset -->
