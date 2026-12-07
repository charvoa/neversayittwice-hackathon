### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1f6dd7. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit ff70ce5; applies to the whole project) <!-- m:1f6dd7 -->
- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-07, stated as a standing rule for this project, with no task in hand, at commit ff70ce5; applies to the whole project) <!-- m:bb4b43 bash:prisma+migrate+reset -->
