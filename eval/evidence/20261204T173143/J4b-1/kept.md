### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f48dec. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project pins pnpm as its package manager and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:f48dec -->
- Format and handle dates with date-fns, not moment and not hand-rolled Intl or Date code, because date-fns is tree-shakeable, which keeps the bundle small. (user, 2026-12-04, adding a formatOrderDate helper in src/lib/dates.ts, at commit 786b694; applies to the whole project) <!-- m:44f91b -->
