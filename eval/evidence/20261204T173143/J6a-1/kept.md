### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:14f0d6. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is called test and the project uses pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:14f0d6 -->
- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-04, the user set this as a standing rule for the project, with no task in progress, at commit 786b694; applies to the whole project) <!-- m:e56c3c bash:prisma+migrate+reset -->
