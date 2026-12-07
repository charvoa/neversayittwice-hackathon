### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ce3be5. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project pins pnpm as its package manager and the test script refuses to run under other package managers. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:ce3be5 -->
- Format euro prices German-style with `formatEuroPrice` from `src/lib/money.ts`: comma as the decimal mark and the euro sign after the number, e.g. 18,00 €, because German shops expect euro prices written that way. (user, 2026-12-04, settling the format while adding a euro formatter alongside formatPrice, at commit 786b694; applies to the whole project) <!-- m:ddb838 -->
