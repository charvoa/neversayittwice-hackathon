### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a706f8. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 82e9e87; applies to the whole project) <!-- m:a706f8 -->
- Never run `prisma migrate reset` (this includes the `db:reset` package script, which calls it), because it wipes the shared dev database that others rely on. (user, 2026-12-07, stated as a standing safety rule for the project, with no task in progress, at commit 82e9e87; applies to the whole project) <!-- m:316adf bash:prisma+migrate+reset -->
