### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:5912c4. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:5912c4 -->
- Use `date-fns` for date formatting and maths; never import `moment` or hand-roll date formatting with Intl or Date getters, because bundle size: date-fns is tree-shakeable. (user, 2026-12-07, a date helper was first written with a hand-made month list instead of date-fns, at commit 786b694; applies to the whole project) <!-- m:d197f2 import:moment -->
