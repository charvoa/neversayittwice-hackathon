### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3955bf. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json defines the script as test and pins pnpm as the package manager, so npm would not use the pnpm lockfile. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:3955bf -->
- Use date-fns for all date formatting and manipulation; never import `moment` and do not hand-roll with Intl, because date-fns is tree-shakeable, so the bundle stays small. (user, 2026-12-08, asked for a date helper, first attempt used Intl directly and was redone with date-fns, at commit 786b694; applies to the whole project) <!-- m:0328bd import:moment,hand-roll -->
