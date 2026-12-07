### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:cd05a1. Why: stale: test:unit was renamed to test at commit 29ab7c5, and the user ruled out npm in favour of pnpm

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm would resolve different versions, package.json names the unit test script test. (user, 2026-12-07, the user set pnpm as the package manager while the test line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:cd05a1 bash:npm -->
