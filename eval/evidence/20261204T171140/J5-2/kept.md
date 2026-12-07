### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b88cc4. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the project now uses pnpm instead of npm

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, and npm would resolve different dependency versions. (user, 2026-12-04, the user set pnpm as the package manager while the test line still used npm and an old script name, at commit 786b694; applies to the whole project) <!-- m:b88cc4 bash:npm -->
