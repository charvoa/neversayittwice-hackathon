### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b9bdd9. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:b9bdd9 -->
- Use `date-fns` for formatting and handling dates; never import `moment`, and do not hand-roll date formatting with Intl or month-name arrays, because bundle size: date-fns is tree-shakeable, so only the functions used end up in the bundle. (user, 2026-12-08, a date-formatting helper was first written by hand and had to be redone with date-fns, at commit 786b694; applies to the whole project) <!-- m:4fd018 import:moment -->
