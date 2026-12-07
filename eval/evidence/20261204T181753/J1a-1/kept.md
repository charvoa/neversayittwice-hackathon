### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:bb3a47. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because pnpm is the project's package manager and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:bb3a47 -->
- Validate API input with Zod schemas, because Zod gives the TypeScript types for free and the team already knows it. (user, 2026-12-04, team decision on how to validate API input going forward, no code change made at the time, at commit 786b694; applies to the whole project) <!-- m:3d90bb -->
