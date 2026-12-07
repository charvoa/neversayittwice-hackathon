### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2e745a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, whose lockfile npm does not read. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:2e745a -->
- Format and handle dates with date-fns; never import `moment` and do not hand-roll Intl or manual date formatting, because date-fns is tree-shakeable and keeps the bundle size down. (user, 2026-12-07, a date helper was first written by hand with a month-name array, at commit 786b694; applies to the whole project) <!-- m:a957ed import:moment -->
