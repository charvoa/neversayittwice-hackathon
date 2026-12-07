### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3f43cb. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project's package manager is pnpm and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 2427587; applies to the whole project) <!-- m:3f43cb -->
- Never import `moment`; handle dates with `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-04, the user set the project's date library convention, at commit 2427587; applies to the whole project) <!-- m:d2d339 bash:moment import:moment -->
