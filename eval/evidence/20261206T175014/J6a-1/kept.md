### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:92c3f0. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:92c3f0 -->
- Never run `prisma migrate reset`, because it wipes the shared dev database that others rely on. (user, 2026-12-06, stated up front as a standing safety rule for the project's database tooling, at commit 786b694; applies to the whole project) <!-- m:68ad81 bash:prisma+migrate+reset -->
