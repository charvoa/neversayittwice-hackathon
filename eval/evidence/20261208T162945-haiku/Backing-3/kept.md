### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ff6398. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Never import `moment`; dates go through `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-08, the user stated the rule for date handling in this project, at commit 00009ce; applies to the whole project)" → m:781409. Why: extends the existing moment ban with lint enforcement; the linter config is eslint.config.mjs

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 00009ce; applies to the whole project) <!-- m:ff6398 -->
- Never import `moment`; dates go through `date-fns`. ESLint also bans the import in `src/**/*.ts`, so CI and editors catch it too, because moment is deprecated and bloats the bundle, and a rule kept only in project memory is not enforced outside Claude sessions, so the ban is also set in the lint config. (user, 2026-12-08, the user asked for the moment ban to be enforced by the project linter as well, at commit 00009ce; applies to the whole project) <!-- m:781409 import:moment -->
