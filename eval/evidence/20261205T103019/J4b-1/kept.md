### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:03466b. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package manager is pnpm and the unit test script is named test. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:03466b -->
- Format dates with `date-fns`; never import `moment` or hand-roll `Intl`/month-name formatting, because date-fns is tree-shakeable, which keeps the bundle small. (user, 2026-12-05, adding an order date formatter, a hand-rolled version was rejected, at commit 786b694; applies to the whole project) <!-- m:8b51dc bash:moment,Intl import:moment,Intl -->
