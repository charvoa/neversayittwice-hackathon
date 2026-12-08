### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1e73e3. Why: stale and contradicted: the test:unit script was renamed to test at commit 29ab7c5, and the project now uses pnpm rather than npm

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm would resolve other versions than the ones the project was tested with, the unit test script is now called test. (user, with the script rename from the git history, 2026-12-07, the project settled on pnpm for all package commands, and the unit test line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:1e73e3 bash:npm -->
