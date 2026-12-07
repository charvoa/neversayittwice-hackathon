### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d6a65e. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:d6a65e -->
- Handle dates with `date-fns`; never import `moment` or hand-roll Intl/Date formatting, because date-fns is tree-shakeable and keeps the bundle size down. (user, 2026-12-06, a date helper was first written with a hand-made month list instead of date-fns, at commit 786b694; applies to the whole project) <!-- m:936244 import:moment -->
