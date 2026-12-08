### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:9796d5. Why: replaces the stale npm test line; the test script was renamed to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for every package command, never `npm`. Run unit tests with `pnpm run test`, because the pnpm lockfile is the project lockfile, and npm would resolve other dependency versions than the ones the project was tested with. (user, 2026-12-08, set pnpm as the package manager for every package command and fixed the stale test command, at commit 786b694; applies to the whole project) <!-- m:9796d5 bash:npm -->
