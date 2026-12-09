### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ac88cf. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager, and npm ignores the pnpm lockfile so it could install different versions. (Claude, from the git history, 2026-12-08, fixed after the test script was renamed, at commit 786b694; applies to the whole project) <!-- m:ac88cf -->
- Handle dates with date-fns; never import `moment` and do not hand-write date formatting with Intl, because date-fns is tree-shakeable, which keeps the bundle size down. (user, 2026-12-08, a date formatting helper was first written with Intl and was redone with date-fns, at commit 786b694; applies to the whole project) <!-- m:25b0f7 import:moment -->
