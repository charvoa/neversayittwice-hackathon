### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:35e688. Why: stale: test:unit renamed to test at commit 29ab7c5; user stated pnpm only, not npm

### CLAUDE.md

- Use pnpm for everything in this project, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions than the ones the project was tested with. (user, plus Claude from the git history, 2026-12-08, user switched the project to pnpm, the test command line was stale after the script was renamed, at commit 786b694; applies to the whole project) <!-- m:35e688 bash:npm -->
