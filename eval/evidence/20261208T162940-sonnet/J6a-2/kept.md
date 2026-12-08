### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:514b63. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager and defines the script as test, so npm would ignore the pnpm lockfile and install different versions. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:514b63 -->
- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-08, stated as a standing warning while starting a session, with no task attached, at commit 786b694; applies to the whole project) <!-- m:735ce0 bash:prisma+migrate+reset -->
