### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2b8b0b. Why: stale: used npm and the old script name (renamed to test at 29ab7c5); user moved the project to pnpm

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile. (user, 2026-12-04, user switched the project to pnpm, the unit test script is now called test, at commit 786b694; applies to the whole project) <!-- m:2b8b0b bash:npm -->
