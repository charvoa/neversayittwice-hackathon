### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:710c37. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:710c37 -->
- Format and handle dates with `date-fns`; never import `moment` or hand-roll `Intl`/`toLocaleDateString` formatting, because bundle size: date-fns is tree-shakeable. (user, 2026-12-07, a date helper was written with toLocaleDateString and had to be redone with date-fns, at commit 786b694; applies to the whole project) <!-- m:10b3e0 import:moment -->
