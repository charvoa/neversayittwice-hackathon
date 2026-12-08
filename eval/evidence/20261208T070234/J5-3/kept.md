### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:970d71. Why: stale and contradicted: the test:unit script was renamed to test at commit 29ab7c5, and npm is now ruled out in favour of pnpm

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because npm does not read the pnpm lockfile and resolves different dependency versions than the ones the project is locked and tested with, the unit test script is named test. (user, 2026-12-08, switching the project wholly to pnpm, and fixing the test command after the unit test script was renamed, at commit 786b694; applies to the whole project) <!-- m:970d71 bash:npm -->
