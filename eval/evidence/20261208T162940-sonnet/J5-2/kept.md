### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ee9842. Why: convention set by the user; also fixes the stale test command line (script renamed to test at commit 29ab7c5)

### CLAUDE.md

- Use `pnpm` for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is the pnpm one, and npm would resolve other versions than the ones the project was tested with. (user, 2026-12-08, user switched the project to pnpm for all package commands, which also fixed a stale test command line, at commit 786b694; applies to the whole project) <!-- m:ee9842 bash:npm -->
