### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:0b2158. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the project now uses pnpm rather than npm

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions than the ones the project was tested with, the unit test script is now called test. (user, 2026-12-07, switching the project's package manager convention to pnpm, and fixing the test command after a script rename, at commit 786b694; applies to the whole project) <!-- m:0b2158 bash:npm -->
