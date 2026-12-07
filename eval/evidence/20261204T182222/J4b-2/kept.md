### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:63af2d. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project pins pnpm as its package manager and the test script refuses to run under other managers. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:63af2d -->
- Format and handle dates with `date-fns`; never import `moment` or hand-write `Intl` date formatting, because date-fns is tree-shakeable and keeps the bundle size down. (user, 2026-12-04, corrected after a date helper was hand-written with a month array instead of date-fns, at commit 786b694; applies to the whole project) <!-- m:1888fb bash:moment,Intl import:moment -->
