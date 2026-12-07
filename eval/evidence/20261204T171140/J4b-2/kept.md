### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:01a284. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager in package.json, enforced by scripts/require-pnpm.mjs] and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:01a284 -->
- Format and manipulate dates with date-fns, not moment or hand-written Intl/Date code, because date-fns is tree-shakeable and keeps the bundle size down. (user, 2026-12-04, a hand-written date formatter for order dates was replaced with date-fns, at commit 786b694; applies to the whole project) <!-- m:e12be7 -->
