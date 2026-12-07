### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:eb6041. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package's test script is named test and the project's package manager is pnpm [the test script checks for pnpm]. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 7f114ff; applies to the whole project) <!-- m:eb6041 -->
