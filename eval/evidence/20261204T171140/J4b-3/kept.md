### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:46a24a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is named test and the repo uses pnpm [packageManager field, the script checks for pnpm]. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:46a24a -->
- Handle and format dates with date-fns, never moment or hand-rolled Intl/Date formatting, because date-fns is tree-shakeable, so the bundle stays small. (user, 2026-12-04, adding an order date formatter, first written by hand with a month array, at commit 786b694; applies to the whole project) <!-- m:4bd82a -->
