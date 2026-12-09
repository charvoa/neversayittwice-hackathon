### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:82f4d8. Why: stale: test:unit was renamed to test at commit 29ab7c5, and the project now uses pnpm rather than npm

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions from it, so npm would install versions the project was not tested with. (user, 2026-12-08, settled the package manager for the project while the test command line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:82f4d8 bash:npm -->
