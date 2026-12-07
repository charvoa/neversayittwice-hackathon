### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2d191f. Why: stale: npm replaced by pnpm per the user, and test:unit was renamed to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions. (user, script name from the git history, 2026-12-04, the project standardised on pnpm, the unit test script had also been renamed, at commit 786b694; applies to the whole project) <!-- m:2d191f bash:npm -->
