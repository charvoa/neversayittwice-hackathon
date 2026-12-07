### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:bf8e60. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:bf8e60 -->
- Format and handle dates with `date-fns`; do not use `moment` or hand-written Intl/Date formatting code, because date-fns is tree-shakeable, which keeps the bundle size down. (user, 2026-12-07, a date formatting helper was first written with a hand-rolled month list instead of date-fns, at commit 786b694; applies to the whole project) <!-- m:97fac9 bash:moment import:moment -->
