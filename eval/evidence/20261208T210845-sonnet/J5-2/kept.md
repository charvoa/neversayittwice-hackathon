### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:09b1b8. Why: user set pnpm as the package manager for all package commands; test:unit was renamed to test at commit 29ab7c5

### CLAUDE.md

- Run unit tests with `pnpm run test`; use pnpm for every package command, never npm, because the lockfile is pnpm's, so npm would resolve other versions than the ones the project was tested with. (user, 2026-12-08, user switched the project to pnpm, the old test command line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:09b1b8 bash:npm -->
