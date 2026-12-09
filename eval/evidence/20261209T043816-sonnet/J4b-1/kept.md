### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7b9843. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager and npm ignores the pnpm lockfile, so it would install different versions. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:7b9843 -->
- Format and handle dates with `date-fns`; do not use moment or hand-rolled Intl/manual date code, because date-fns is tree-shakeable, which keeps the bundle small. (user, 2026-12-09, a date helper was first written by hand and the user asked for it to be redone with date-fns, at commit 786b694; applies to the whole project) <!-- m:ac90f7 import:moment -->
