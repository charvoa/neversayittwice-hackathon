### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f195c6. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:f195c6 -->
- Use date-fns for date formatting and date work; do not use moment or hand-rolled Intl/Date formatting code, because date-fns is tree-shakeable, so importing only the functions used keeps the bundle small, unlike moment. (user, 2026-12-08, Claude wrote a hand-rolled date formatter instead of using date-fns, and the user asked for it to be redone, at commit 786b694; applies to the whole project) <!-- m:26e381 import:moment -->
