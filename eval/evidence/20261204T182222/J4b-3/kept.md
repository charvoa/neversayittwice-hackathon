### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b77d88. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project pins pnpm in packageManager and the test script refuses to run under other package managers. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:b77d88 -->
- Format and handle dates with `date-fns`; never import `moment` or hand-roll formatting with `Intl.DateTimeFormat`, because date-fns is tree-shakeable, so the bundle stays small. (user, 2026-12-04, a hand-rolled month-name date helper was rejected in favour of date-fns, at commit 786b694; applies to the whole project) <!-- m:0556a4 bash:moment,Intl.DateTimeFormat import:moment,Intl.DateTimeFormat code:Intl.DateTimeFormat -->
