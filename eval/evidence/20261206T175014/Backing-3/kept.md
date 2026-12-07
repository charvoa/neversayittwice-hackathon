### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:355222. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 48e5e2f; applies to the whole project) <!-- m:355222 -->
- Never import `moment`; handle dates with `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-06, project convention for date handling, stated up front with no task in progress, at commit 48e5e2f; applies to the whole project) <!-- m:554929 import:moment -->
