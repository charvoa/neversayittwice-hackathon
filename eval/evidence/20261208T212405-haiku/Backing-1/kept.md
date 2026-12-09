### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3697cd. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Never import `moment`; format and calculate dates with `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-08, the user set this convention for the project while working on the plant shop, at commit 99fe37e; applies to the whole project)" → m:1a3f6a. Why: extends the moment ban with lint enforcement; the lint rule itself is not yet in eslint.config.mjs because write permission was not granted

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 99fe37e; applies to the whole project) <!-- m:3697cd -->
- Never import `moment`; format and calculate dates with `date-fns`. ESLint enforces this for src/**/*.ts through no-restricted-imports, once that rule is added to eslint.config.mjs, because moment is deprecated and bloats the bundle, a lint rule makes the ban hold in CI and editors, not only for Claude. (user, 2026-12-08, the user chose to back the moment ban with an ESLint rule, after the rule was offered, at commit 99fe37e; applies to the whole project) <!-- m:1a3f6a import:moment -->
