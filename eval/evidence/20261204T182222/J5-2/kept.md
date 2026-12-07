### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:56bb8f. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the project uses pnpm, not npm

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, and npm would resolve different dependency versions. (user, plus Claude from the git history, 2026-12-04, user set pnpm as the package manager while the unit test command line was out of date after a script rename, at commit 786b694; applies to the whole project) <!-- m:56bb8f bash:npm -->
