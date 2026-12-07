### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3340a5. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager in package.json] and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit b1c72ea; applies to the whole project) <!-- m:3340a5 -->
- Never run `prisma migrate reset` (including via the `db:reset` script), because it wipes the shared dev database. (user, 2026-12-04, user set this as a standing rule, package.json's db:reset script calls it with --force, at commit b1c72ea; applies to the whole project) <!-- m:68af6b bash:prisma+migrate+reset -->
