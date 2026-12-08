### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:9cf131. Why: stale: test:unit was renamed to test at commit 29ab7c5, and the user ruled out npm in favour of pnpm

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because npm does not read the pnpm lockfile and resolves different versions from it, and package.json pins pnpm as the package manager. (user, 2026-12-08, moving the project fully to pnpm, the old line also named a test script that no longer exists, at commit 786b694; applies to the whole project) <!-- m:9cf131 bash:npm -->
