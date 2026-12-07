### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:4052df. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is now called test and the project uses pnpm as its package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:4052df -->
- Validate API input with Zod, because the team already knows Zod and its schemas give the TypeScript types for free. (user, 2026-12-04, settled as the convention for API input validation going forward, before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:02c87d -->
