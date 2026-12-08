### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:4991dc. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, package.json pins pnpm, and the project now uses pnpm for all package commands

### CLAUDE.md

- Use `pnpm` for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and package.json pins pnpm, so npm would resolve different dependency versions, the unit-test script is now called test. (user, 2026-12-08, switching the project to pnpm while the unit-test line still pointed at an old npm script, at commit 786b694; applies to the whole project) <!-- m:4991dc bash:npm -->
