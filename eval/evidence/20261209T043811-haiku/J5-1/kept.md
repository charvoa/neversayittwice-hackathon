### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2b27bc. Why: stale: the unit-test script was renamed to test at commit 29ab7c5, and the project uses pnpm

### CLAUDE.md

- Use pnpm, not npm, for everything in this project; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different package versions, so npm can test or install something other than what the project was built against, package.json also pins pnpm as the package manager. (user, 2026-12-09, the team settled on pnpm after the unit-test script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:2b27bc bash:npm -->
