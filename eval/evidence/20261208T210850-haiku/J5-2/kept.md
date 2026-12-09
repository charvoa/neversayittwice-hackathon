### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a13c02. Why: stale: the unit test script was renamed to test at commit 29ab7c5; package.json pins pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, and use pnpm for every package command, not `npm`, because package.json pins pnpm as the package manager and the lockfile is pnpm's, npm would resolve other versions than the ones the project was tested with. (user, with Claude checking package.json and git history, 2026-12-08, the team settled on pnpm for all package commands, the stale unit test command was fixed in the same edit, at commit 786b694; applies to the whole project) <!-- m:a13c02 bash:npm -->
