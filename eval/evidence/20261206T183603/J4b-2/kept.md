### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:424357. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:424357 -->
- Format and handle dates with `date-fns`; never import `moment` or hand-roll date formatting with Intl or month arrays, because date-fns is tree-shakeable and keeps the bundle size down. (user, 2026-12-06, a date-formatting helper was first written by hand instead of with date-fns, at commit 786b694; applies to the whole project) <!-- m:f2f9b4 import:moment -->
