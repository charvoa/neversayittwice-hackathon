### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f9f1c4. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:f9f1c4 -->
- Use date-fns for date formatting and manipulation, not moment or hand-written Intl code, because date-fns is tree-shakeable, so importing only the functions used keeps the bundle size down. (user, 2026-12-08, asked to format a date, a hand-written formatter was used instead of date-fns, at commit 786b694; applies to the whole project) <!-- m:1c731f import:moment -->
