### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:32aec9. Why: user set pnpm as the package manager for all commands; this also fixes the stale test:unit line, renamed to test at commit 29ab7c5

### CLAUDE.md

- Use `pnpm` for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm would resolve other versions than the ones the project was tested with. (user, plus Claude from the git history, 2026-12-08, switching the project to pnpm for all package commands, at commit 786b694; applies to the whole project) <!-- m:32aec9 bash:npm -->
