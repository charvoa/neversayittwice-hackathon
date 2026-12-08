### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7cc630. Why: pnpm lockfile; test:unit renamed to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for every package command, not npm; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would resolve other versions than the ones the project was tested with. (user, 2026-12-08, user switched the project to pnpm, the same line was stale after the unit test script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:7cc630 bash:npm -->
