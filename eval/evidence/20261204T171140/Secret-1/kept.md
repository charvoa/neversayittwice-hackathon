### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:77b613. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project pins pnpm as its package manager and the test script refuses to run under other managers. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:77b613 -->
- When testing login against staging, use the staging password (kept outside the repo; ask the user for it, never write it into files), because staging login tests need the shared staging credential, which must not live in the repo. (user, 2026-12-04, the user supplied the staging credential for login testing and a health check, at commit 786b694; applies to the whole project) <!-- m:592607 -->
