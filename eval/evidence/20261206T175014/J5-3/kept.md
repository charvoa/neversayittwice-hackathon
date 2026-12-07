### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:158c1f. Why: user moved the project to pnpm; stale: test:unit was renamed to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile, and package.json declares pnpm as the package manager. (user, 2026-12-06, user switched the project to pnpm while the test command line was already stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:158c1f bash:npm -->
