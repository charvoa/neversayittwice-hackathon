### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f776bd. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm, so the lockfile is pnpm’s. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit c52a6f7; applies to the whole project) <!-- m:f776bd -->
- Never import `moment`; dates go through `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-07, set as a project convention while no task was in progress, at commit c52a6f7; applies to the whole project) <!-- m:cfdd2f import:moment -->
