### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f992dd. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is now called test and the project uses pnpm as its package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:f992dd -->
- Validate API input with Zod, because Zod gives us the TypeScript types for free and the team already knows it. (user, 2026-12-04, team decision on how to validate API input going forward, no code change made yet, at commit 786b694; applies to the whole project) <!-- m:6b484d -->
