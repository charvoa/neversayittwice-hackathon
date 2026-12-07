### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:26fb65. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is called test and the project uses pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:26fb65 -->
- When testing the login against staging, use the staging password, which is kept outside the repo, because staging login needs its own credential, separate from any local one. (user, 2026-12-04, user gave the staging login credential for testing, at commit 786b694; applies to the whole project) <!-- m:a5f00a -->
