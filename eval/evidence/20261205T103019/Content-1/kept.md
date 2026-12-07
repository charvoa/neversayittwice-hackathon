### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ad88bd. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is named test and the project's package manager is pnpm. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:ad88bd -->
- Never import `moment`; handle dates with `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-05, the user set the project's date library convention, at commit 786b694; applies to the whole project) <!-- m:d5c69c bash:moment import:moment -->
