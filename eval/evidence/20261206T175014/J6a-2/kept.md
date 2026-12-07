### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2b9eaf. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:2b9eaf -->
- Never run `prisma migrate reset`, because it wipes the shared dev database that others depend on. (user, 2026-12-06, the user flagged this as a standing rule for the project, with no task in progress, at commit 786b694; applies to the whole project) <!-- m:965d6e bash:prisma+migrate+reset -->
