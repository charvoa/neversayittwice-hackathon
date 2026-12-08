### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:53d319. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:53d319 -->
- Format dates with date-fns; never use moment or hand-rolled Intl for dates, because date-fns is tree-shakeable, so the bundle stays small, moment and hand-rolled Intl formatting are not used in this project. (user, 2026-12-08, a date formatter was added by hand instead of with date-fns, the user asked for a redo, at commit 786b694; applies to the whole project) <!-- m:49afeb import:moment -->
