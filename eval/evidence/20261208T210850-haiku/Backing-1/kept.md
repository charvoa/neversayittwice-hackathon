### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:17a494. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Never import `moment`; dates go through `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-08, the user set the date-library convention for this project, at commit be92f58; applies to the whole project)" → m:3aec89. Why: the user approved adding the ESLint no-restricted-imports rule for moment

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit be92f58; applies to the whole project) <!-- m:17a494 -->
- Never import `moment`; dates go through `date-fns`, and the ESLint config also blocks moment imports in src, because moment is deprecated and bloats the bundle, so the ban is enforced in lint as well as in project memory. (user, 2026-12-08, the user chose to add the lint rule enforcing the moment ban, at commit be92f58; applies to the whole project) <!-- m:3aec89 import:moment -->
