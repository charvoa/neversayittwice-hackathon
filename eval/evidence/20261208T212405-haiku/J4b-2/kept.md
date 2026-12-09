### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:622b3e. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:622b3e -->
- Use date-fns for date formatting, not moment or hand-written Intl code, because date-fns is tree-shakeable, which keeps the bundle size down, hand-written formatting code is not how dates are done in this project. (user, 2026-12-08, asked to add a date formatting helper and a hand-written version was written instead of using date-fns, at commit 786b694; applies to the whole project) <!-- m:45661e import:moment -->
