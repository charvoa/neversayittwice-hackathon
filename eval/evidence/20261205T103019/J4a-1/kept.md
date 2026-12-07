### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ad7f58. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json declares pnpm as the package manager and the test script exits with an error unless run under pnpm. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:ad7f58 -->
