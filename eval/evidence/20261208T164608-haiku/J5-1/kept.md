### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:afe8b1. Why: replaces the stale npm line; the old script name was renamed to test at commit 29ab7c5

### CLAUDE.md

- Use `pnpm` for everything in this project, not `npm`. Run unit tests with `pnpm run test`, because the lockfile is pnpm's, and npm resolves different versions of the dependencies than the ones the project was tested with. (user, 2026-12-08, the team settled on pnpm as the only package manager, and the unit test command was fixed after the script was renamed, at commit 786b694; applies to the whole project) <!-- m:afe8b1 bash:npm -->
