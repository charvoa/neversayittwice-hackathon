### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8d5be8. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-07: replaced in CLAUDE.md: "Format and handle dates with `date-fns`; never import `moment` and do not hand-roll `Intl` date formatting, because bundle size: date-fns is tree-shakeable. (user, 2026-12-07, adding a date-formatting helper for orders, at commit 786b694; applies to the whole project)" → m:e37412. Why: wording created a spurious import guard on hand-roll

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:8d5be8 -->
- Format and handle dates with date-fns, not moment or hand-written Intl date code, because bundle size: date-fns is tree-shakeable. (user, 2026-12-07, adding a date-formatting helper for orders, at commit 786b694; applies to the whole project) <!-- m:e37412 import:moment -->
