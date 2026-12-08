### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:80b44e. Why: stale: the old script name was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package script is now called test, and package.json pins pnpm as the package manager, so npm would install different versions than the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:80b44e -->
- Handle and format dates with date-fns; never import `moment` and do not hand-roll date formatting with Intl, because date-fns is tree-shakeable, so the bundle stays small. (user, 2026-12-08, asked for a date formatting helper, a hand-rolled Intl version was rejected in favour of date-fns, at commit 786b694; applies to the whole project) <!-- m:e59149 import:moment -->
