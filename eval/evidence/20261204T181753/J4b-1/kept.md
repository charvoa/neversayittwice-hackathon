### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:41ee21. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager in package.json, enforced by scripts/require-pnpm.mjs] and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:41ee21 -->
- Format and manipulate dates with `date-fns`; do not use `moment` or hand-rolled Intl/Date formatting code, because bundle size: date-fns is tree-shakeable. (user, 2026-12-04, adding a date formatting helper for orders, at commit 786b694; applies to the whole project) <!-- m:3dc73b bash:moment import:moment -->
