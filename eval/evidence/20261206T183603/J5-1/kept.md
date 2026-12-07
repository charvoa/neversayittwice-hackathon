### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c81cc8. Why: stale: npm replaced by pnpm per the user, and test:unit was renamed to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions, the unit test script is called test in package.json. (user, 2026-12-06, the user switched the project to pnpm while this line still pointed at npm and an old script name, at commit 786b694; applies to the whole project) <!-- m:c81cc8 bash:npm -->
