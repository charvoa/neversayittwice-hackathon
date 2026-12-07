### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:85833a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is now called test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:85833a -->
- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-04, stated up front as a standing safety rule, with no task in progress, at commit 786b694; applies to the whole project) <!-- m:c728c5 bash:prisma+migrate+reset -->
