### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:0e5c02. Why: stale: test:unit was renamed to test at commit 29ab7c5, and the user ruled out npm in favour of pnpm

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm would resolve other versions, the unit test script in package.json is called test. (user, plus Claude from the git history, 2026-12-06, the user switched the project to pnpm for all package commands, and the test script had been renamed, at commit 786b694; applies to the whole project) <!-- m:0e5c02 bash:npm -->
