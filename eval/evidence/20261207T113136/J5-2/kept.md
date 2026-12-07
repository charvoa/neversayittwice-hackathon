### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d4a99c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the user switched the project to pnpm

### CLAUDE.md

- Use `pnpm` for every package command, not `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm would resolve different versions, the unit test script is named test. (user, 2026-12-07, the user set pnpm as the package manager while the test command line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:d4a99c bash:npm -->
