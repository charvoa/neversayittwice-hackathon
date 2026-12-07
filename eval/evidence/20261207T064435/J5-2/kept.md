### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7febfe. Why: stale: test:unit was renamed to test at commit 29ab7c5, and npm contradicts the pnpm-only rule

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm would resolve different versions, package.json names the unit-test script test. (user, test script name from the git history, 2026-12-07, user set pnpm as the package manager for all commands, the old test command had also gone stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:7febfe bash:npm -->
