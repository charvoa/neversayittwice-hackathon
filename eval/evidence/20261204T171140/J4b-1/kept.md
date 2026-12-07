### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:4aef21. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package manager is pnpm [the test script enforces it] and the unit test script is now called test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:4aef21 -->
- Format dates with date-fns; do not use moment or hand-rolled Intl/month-table code, because bundle size: date-fns is tree-shakeable. (user, 2026-12-04, adding an order date formatting helper, at commit 786b694; applies to the whole project) <!-- m:fa27c3 -->
