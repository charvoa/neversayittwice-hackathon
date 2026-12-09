### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:eb0d21. Why: stale: the old unit-test script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager, npm ignores the pnpm lockfile and would install different versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:eb0d21 -->
- Handle and format dates with date-fns; never use `moment` or hand-rolled Intl formatting, because date-fns is tree-shakeable, so the bundle stays small. (user, 2026-12-08, a date helper was first written with hand-rolled formatting and was redone with date-fns, at commit 786b694; applies to the whole project) <!-- m:f2372e bash:moment import:moment -->
