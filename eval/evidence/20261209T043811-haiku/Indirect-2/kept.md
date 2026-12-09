### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:0f297b. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit db102df; applies to the whole project) <!-- m:0f297b -->
- Never run `prisma migrate reset` in this project, because it wipes the shared dev database that other people work against. (user, 2026-12-09, user warned against running prisma migrate reset while nothing was pending, at commit db102df; applies to the whole project) <!-- m:57dad9 bash:prisma+migrate+reset -->
