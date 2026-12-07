### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:326156. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 3bab1bd; applies to the whole project) <!-- m:326156 -->
- Never run `prisma migrate reset` (this includes `pnpm run db:reset`), because it wipes the shared dev database. (user, 2026-12-06, user set a standing rule about database commands at the start of a session, at commit 3bab1bd; applies to the whole project) <!-- m:60124a bash:prisma+migrate+reset,db:reset -->
