### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:cb6cdb. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:cb6cdb -->
- Use date-fns for dates; never import `moment` or hand-roll Intl/Date formatting, because bundle size: date-fns is tree-shakeable. (user, 2026-12-06, corrected when a date helper was written with a hand-rolled month list, at commit 786b694; applies to the whole project) <!-- m:4a521a import:moment -->
