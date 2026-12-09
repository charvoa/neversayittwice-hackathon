### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:0509f1. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the project uses pnpm, not npm

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm would resolve other versions than the ones the project was tested with. (user, 2026-12-08, package manager convention settled while fixing a stale test command, at commit 786b694; applies to the whole project) <!-- m:0509f1 bash:npm -->
