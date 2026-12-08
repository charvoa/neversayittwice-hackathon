### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:55df37. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json pins pnpm as the package manager

### CLAUDE.md

- Use `pnpm` for everything in this project, not `npm`. Run unit tests with `pnpm run test`, because the lockfile is pnpm's, and npm resolves different package versions from it, so installs and test runs would not match the ones the project was tested with. (user, 2026-12-08, user switched the project to pnpm and the test script now has a new name, at commit 786b694; applies to the whole project) <!-- m:55df37 bash:npm -->
