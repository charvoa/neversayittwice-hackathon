### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a27ac6. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:a27ac6 -->
- Format and manipulate dates with date-fns; do not use moment or hand-written Intl date code, because date-fns is tree-shakeable, so it keeps the bundle size down. (user, 2026-12-08, a date helper was written by hand with Intl and the user asked for it to use date-fns instead, at commit 786b694; applies to the whole project) <!-- m:822506 import:moment -->
