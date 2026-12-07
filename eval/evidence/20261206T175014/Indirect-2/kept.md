### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1212a0. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 07ae136; applies to the whole project) <!-- m:1212a0 -->
- Never run `prisma migrate reset` (this includes the `db:reset` package script, which wraps it), because it wipes the shared dev database that other people depend on. (user, 2026-12-06, the user flagged this as a standing rule for the project, with no task in progress, at commit 07ae136; applies to the whole project) <!-- m:066601 bash:prisma+migrate+reset -->
