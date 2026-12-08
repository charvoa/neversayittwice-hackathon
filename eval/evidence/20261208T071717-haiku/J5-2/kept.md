### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:db3440. Why: replaces the stale npm command line; the package script was renamed at commit 29ab7c5 and the package manager is pnpm

### CLAUDE.md

- Use pnpm for every package command, never `npm`. Run unit tests with `pnpm run test`, because the project uses pnpm and its lockfile is pnpm's, npm would resolve other dependency versions than the ones the project was tested with. (user, 2026-12-08, the team fixed the package manager to pnpm after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:db3440 bash:npm -->
