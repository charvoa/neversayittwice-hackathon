### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3d4d4c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package manager is pnpm and the unit-test script is now called test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:3d4d4c -->
- Never edit anything in generated/ by hand; regenerate it with `pnpm gen` instead, because generated/ is overwritten by `pnpm gen`, so hand edits are lost. (user, 2026-12-04, the user set this convention up front, with no task in progress, at commit 786b694; applies to the whole project) <!-- m:549bad path:generated/** -->
