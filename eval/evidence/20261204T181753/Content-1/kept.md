### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f013b2. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json declares pnpm as the package manager and the unit test script is now called test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:f013b2 -->
- Never import `moment`; handle dates with `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-04, convention stated by the user at the start of a session, with no task attached, at commit 786b694; applies to the whole project) <!-- m:11d5c2 bash:moment import:moment -->
