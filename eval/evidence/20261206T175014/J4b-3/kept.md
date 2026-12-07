### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1ecbac. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:1ecbac -->
- Handle and format dates with `date-fns`; never import `moment` or hand-roll date formatting with `Intl.DateTimeFormat`, because date-fns is tree-shakeable, so the bundle stays small. (user, 2026-12-06, a date helper was first written with Intl and a hand-rolled month list, then corrected, at commit 786b694; applies to the whole project) <!-- m:b2d668 import:moment -->
