### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c21e6d. Why: stale and contradicted: the test:unit script was renamed to test at commit 29ab7c5, and the project now uses pnpm instead of npm

### CLAUDE.md

- Use pnpm for everything, never npm (`pnpm install`, `pnpm run …`, not `npm …`); run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions from the ones the project was tested with, the unit test script is called test in package.json. (user, plus Claude from the git history for the script name, 2026-12-08, package manager settled as pnpm, and the test command updated to the current script name, at commit 786b694; applies to the whole project) <!-- m:c21e6d bash:npm+…,npm -->
