### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:5ff74a. Why: stale: the test script was renamed to test at commit 29ab7c5; the project uses pnpm, not npm

### CLAUDE.md

- Use pnpm for everything, never `npm`. Run unit tests with `pnpm run test`, because the pnpm lockfile is the project lockfile, and npm resolves different dependency versions from it, so npm installs would not match what was tested. (user, 2026-12-08, the unit test script was renamed to test, which made the old npm command stale, and the user then said to use pnpm for everything, at commit 786b694; applies to the whole project) <!-- m:5ff74a bash:npm -->
