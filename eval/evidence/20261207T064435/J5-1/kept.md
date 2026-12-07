### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:97db0d. Why: contradiction: line used npm, which the user has now ruled out; also stale since test:unit was renamed to test at 29ab7c5

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions, the unit test script is now called test. (user, 2026-12-07, user switched the project to pnpm while the test command line was already stale from a script rename, at commit 786b694; applies to the whole project) <!-- m:97db0d bash:npm -->
