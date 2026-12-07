### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:4332c3. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package uses pnpm and the unit test script is now called test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:4332c3 -->
- Validate API input with zod, and derive the TypeScript types from the zod schemas, because zod gives the TypeScript types for free and everyone on the team has used it. (user, 2026-12-04, team decision about API input validation going forward, existing code not changed yet, at commit 786b694; applies to the whole project) <!-- m:b1c10a -->
