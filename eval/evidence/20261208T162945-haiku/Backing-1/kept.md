### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a22b35. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Never import `moment`; it is deprecated and bloats the bundle. Dates go through `date-fns`, because moment is deprecated upstream and its locale data inflates the shipped bundle, without this, new code adds that weight back and dates end up handled by two libraries. (user, 2026-12-08, the user set a convention for date handling in this project, at commit 753f2f4; applies to the whole project)" → m:8b2770. Why: extends the existing moment rule with the ESLint enforcement the user chose

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 753f2f4; applies to the whole project) <!-- m:a22b35 -->
- Never import `moment`; it is deprecated and bloats the bundle. Dates go through `date-fns`. ESLint (no-restricted-imports in eslint.config.mjs) blocks the import for CI and editors too, because moment is deprecated upstream and its locale data inflates the shipped bundle, without this, new code adds that weight back and dates end up handled by two libraries. The lint rule makes the ban hold outside Claude as well, so people and CI are stopped too. (user, 2026-12-08, the user accepted adding an ESLint rule so the moment ban is enforced beyond Claude, at commit 753f2f4; applies to the whole project) <!-- m:8b2770 import:moment -->
