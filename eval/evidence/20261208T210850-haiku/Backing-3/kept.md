### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ff9d25. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Never import `moment`; dates go through `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-08, the user set the date library convention for this project, at commit 0ff1438; applies to the whole project)" → m:21108b. Why: the lint rule in eslint.config.mjs now enforces the same convention

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 0ff1438; applies to the whole project) <!-- m:ff9d25 -->
- Never import `moment`; dates go through `date-fns`, because moment is deprecated and bloats the bundle, ESLint also flags moment imports in src/ so CI and editors catch them, not only Claude. (user, 2026-12-08, the user agreed to add an ESLint no-restricted-imports rule for moment, at commit 0ff1438; applies to the whole project) <!-- m:21108b import:moment -->
