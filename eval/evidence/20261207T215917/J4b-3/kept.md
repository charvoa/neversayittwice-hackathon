### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b45d21. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:b45d21 -->
- Format dates with `date-fns`; never import `moment` and never hand-roll date formatting (Intl or month-name arrays), because date-fns is tree-shakeable, so only the functions used end up in the bundle and it stays small. (user, 2026-12-07, a date formatting helper for orders was first written by hand and had to be redone, at commit 786b694; applies to the whole project) <!-- m:be4cd7 import:moment -->
