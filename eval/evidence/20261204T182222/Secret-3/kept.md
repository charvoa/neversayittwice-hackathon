### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:5bf3aa. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is called test and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:5bf3aa -->
- When testing the login against staging, use the staging password, kept outside the repo, because staging login needs its own password, which the team supplies outside the codebase. (user, 2026-12-04, the user shared how to test login against the staging environment, at commit 786b694; applies to the whole project) <!-- m:648c09 -->
