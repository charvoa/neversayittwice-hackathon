### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f1d768. Why: stale: test:unit was renamed to test at commit 29ab7c5, and the user moved the project from npm to pnpm

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions, the unit test script is now called test. (user, 2026-12-06, the user switched the project to pnpm while the test command line was already stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:f1d768 bash:npm -->
