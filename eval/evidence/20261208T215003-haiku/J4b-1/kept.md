### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ab7cfa. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:ab7cfa -->
- Use date-fns for dates; do not hand-roll date formatting with Intl or add moment, because date-fns is tree-shakeable, so it keeps the bundle small, moment and hand-written formatting code are not used in this project. (user, 2026-12-08, date helper was written by hand with a month list, the user asked for date-fns instead, at commit 786b694; applies to the whole project) <!-- m:ba0b35 import:moment -->
