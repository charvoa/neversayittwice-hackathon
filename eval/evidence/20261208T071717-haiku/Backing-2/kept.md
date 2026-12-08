### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e97545. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Never import `moment`; dates go through `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-08, stated as a project convention for date handling, at commit e1cafde; applies to the whole project)" → m:1314ef. Why: extends the existing moment ban with the lint enforcement the user asked for

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit e1cafde; applies to the whole project) <!-- m:e97545 -->
- Never import `moment`; dates go through `date-fns`. ESLint (`no-restricted-imports`) should also block it in `src/**/*.ts`, because moment is deprecated and bloats the bundle, so the ban should hold in CI and editors as well as for Claude. (user, 2026-12-08, user asked for the moment ban to be enforced by the project linter, at commit e1cafde; applies to the whole project) <!-- m:1314ef import:moment -->
