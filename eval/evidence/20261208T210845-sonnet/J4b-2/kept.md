### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:575280. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script is named test, and package.json pins pnpm as the package manager, so npm would install different versions from the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:575280 -->
- Format and manipulate dates with date-fns, not moment or hand-written Intl code, because date-fns is tree-shakeable and keeps the bundle size down. (user, 2026-12-08, a date helper was first written with Intl.DateTimeFormat and the user asked for date-fns instead, at commit 786b694; applies to the whole project) <!-- m:89aaac import:moment -->
