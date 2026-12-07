### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e6a1ed. Why: stale: test:unit was renamed to test at commit 29ab7c5; the user ruled out npm in favour of pnpm

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile, and package.json declares pnpm as the package manager and names the unit-test script test. (user, 2026-12-07, switching the project fully to pnpm while fixing a test command that broke after a script rename, at commit 786b694; applies to the whole project) <!-- m:e6a1ed bash:npm -->
