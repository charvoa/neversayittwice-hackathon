### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7b0462. Why: stale: npm replaced by pnpm, and the test:unit script was renamed to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different dependency versions. (user, plus Claude from the git history, 2026-12-04, user switched the project to pnpm, the unit test script had also been renamed, at commit 786b694; applies to the whole project) <!-- m:7b0462 bash:npm -->
