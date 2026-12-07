### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:67e8d6. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager in package.json, enforced by scripts/require-pnpm.mjs] and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:67e8d6 -->
- Format and handle dates with `date-fns`; never import `moment` and do not hand-roll `Intl` date formatting, because bundle size: date-fns is tree-shakeable. (user, 2026-12-04, correction after a date helper was written with hand-rolled month names, at commit 786b694; applies to the whole project) <!-- m:4e4544 bash:moment,Intl import:moment,Intl,hand-roll -->
