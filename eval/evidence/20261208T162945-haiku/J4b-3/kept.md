### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e94707. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:e94707 -->
- Format dates with date-fns (import from date-fns/format); never use moment or hand-rolled Intl or manual formatting, because date-fns is tree-shakeable, so importing only the functions used keeps the bundle small. (user, 2026-12-08, a date helper was first written by hand, the user asked for it to be redone with date-fns, at commit 786b694; applies to the whole project) <!-- m:8121c3 import:moment -->
