### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2b52b6. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is named test and package.json pins pnpm as the package manager [the test script refuses to run without pnpm]. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:2b52b6 -->
- Use `date-fns` for date formatting and parsing; never import `moment` or hand-roll `Intl`/month-table date code, because bundle size: date-fns is tree-shakeable. (user, 2026-12-04, a date helper was hand-rolled with a month table and the user corrected it, at commit 786b694; applies to the whole project) <!-- m:a98feb bash:moment,Intl import:moment,Intl -->
