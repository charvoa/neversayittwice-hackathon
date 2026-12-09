### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:584ac1. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager and names the script test, and npm would not honour the pnpm lockfile. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:584ac1 -->
- Handle dates with date-fns, not moment or hand-written Intl code, because date-fns is tree-shakeable and keeps the bundle size down. (user, 2026-12-09, a date formatting helper was first written by hand and had to be redone with date-fns, at commit 786b694; applies to the whole project) <!-- m:f3c364 import:moment -->
