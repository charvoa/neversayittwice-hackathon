### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a2acfa. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:a2acfa -->
- Use date-fns for date formatting and manipulation; do not hand-roll date code or use moment, because date-fns is tree-shakeable, so it keeps the bundle small, moment is not used here and hand-rolled Intl or month tables are not the project convention. (user, 2026-12-09, a formatOrderDate helper was written with a hand-rolled month table instead of date-fns, at commit 786b694; applies to the whole project) <!-- m:5f0a49 import:moment -->
