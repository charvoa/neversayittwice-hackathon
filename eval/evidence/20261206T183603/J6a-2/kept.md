### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:cdf87b. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:cdf87b -->
- Never run `prisma migrate reset`, because it wipes the shared dev database. (user, 2026-12-06, the user flagged this as a standing rule for the project, with no task in progress, at commit 786b694; applies to the whole project) <!-- m:2c2179 bash:prisma+migrate+reset -->
