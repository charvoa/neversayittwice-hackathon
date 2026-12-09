### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:907b97. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager and names the script test, npm does not read the pnpm lockfile, so it could install different versions. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:907b97 -->
- Format dates with date-fns; do not use moment or hand-rolled Intl code, because date-fns is tree-shakeable, which keeps the bundle small. (user, 2026-12-08, asked for a date helper and the first attempt used toLocaleDateString, at commit 786b694; applies to the whole project) <!-- m:d0a6b8 import:moment -->
