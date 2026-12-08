### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a62883. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit b425979; applies to the whole project) <!-- m:a62883 -->
- Never run `prisma migrate reset` in this project, because it wipes the shared dev database that the whole team uses. (user, 2026-12-08, user stated the rule while no migration was running, at commit b425979; applies to the whole project) <!-- m:99481e bash:prisma+migrate+reset -->
