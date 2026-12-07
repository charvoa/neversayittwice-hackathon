### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:9159bd. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is named test and the repo uses pnpm [package.json packageManager]. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 83d5835; applies to the whole project) <!-- m:9159bd -->
