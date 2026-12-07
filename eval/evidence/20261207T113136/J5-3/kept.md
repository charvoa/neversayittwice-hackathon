### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c43ffd. Why: stale: the test:unit script was renamed to test at commit 29ab7c5 and package.json pins pnpm; user ruled out npm entirely

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile, and package.json pins pnpm as the package manager and names the unit-test script test. (user, plus Claude from the git history, 2026-12-07, user moved the project fully to pnpm while the test command line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:c43ffd bash:npm -->
