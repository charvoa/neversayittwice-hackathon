### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:cd4165. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the user set pnpm as the package manager for every command

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm would resolve other versions than the ones the project was tested with, the unit test script is now called test. (user, 2026-12-08, the team settled on pnpm for all package commands, and the old test command had gone stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:cd4165 bash:npm -->
