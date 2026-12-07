### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c97028. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 351bd62; applies to the whole project) <!-- m:c97028 -->
- Never run `prisma migrate reset` (including via the `db:reset` script), because it wipes the shared dev database that others rely on. (user, 2026-12-06, stated up front as a standing safety rule for the project, at commit 351bd62; applies to the whole project) <!-- m:e91802 bash:prisma+migrate+reset -->
