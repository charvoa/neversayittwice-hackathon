### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:27d227. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is now called test. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:27d227 -->
- Validate API input with Zod, because Zod gives the TypeScript types for free and the team already knows it. (user, 2026-12-05, team decision on how to validate API input going forward, no existing code changed, at commit 786b694; applies to the whole project) <!-- m:ff82b3 -->
