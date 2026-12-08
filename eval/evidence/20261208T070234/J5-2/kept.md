### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:42b22e. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the project now uses pnpm instead of npm

### CLAUDE.md

- Use `pnpm` for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would resolve other versions than the ones the project was tested with. (user, with the script rename taken from the git history, 2026-12-08, switching the project's package commands to pnpm, which also fixed the stale unit-test command after a script rename, at commit 786b694; applies to the whole project) <!-- m:42b22e bash:npm -->
