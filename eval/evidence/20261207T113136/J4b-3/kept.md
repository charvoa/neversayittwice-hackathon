### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e902ff. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, whose lockfile npm does not read. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:e902ff -->
- Format dates with `date-fns`; never import `moment` or hand-roll date formatting with Intl or month-name arrays, because date-fns is tree-shakeable, so the bundle stays small. (user, 2026-12-07, a date helper was first written by hand instead of with date-fns, at commit 786b694; applies to the whole project) <!-- m:e881ed import:moment -->
