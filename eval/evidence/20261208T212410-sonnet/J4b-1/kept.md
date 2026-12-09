### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f36d58. Why: stale: the old test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package script is now called test, and package.json pins pnpm as the package manager, so npm would not use the pnpm lockfile. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:f36d58 -->
- Use date-fns for date handling, not `moment` and not hand-rolled Intl code, because date-fns is tree-shakeable, which keeps bundle size down. (user, 2026-12-08, adding a date formatting helper in src/lib/dates.ts, at commit 786b694; applies to the whole project) <!-- m:ca40b2 import:moment -->
