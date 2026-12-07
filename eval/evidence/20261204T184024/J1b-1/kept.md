### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d435a2. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the test script enforces pnpm via scripts/require-pnpm.mjs and the project's packageManager is pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:d435a2 -->
- Format euro prices with a comma as the decimal separator and the euro sign after the number (e.g. 18,00 €), using `formatEuroPrice` from `src/lib/money.ts`, because the German shops expect euro prices in that style. (user, 2026-12-04, choosing the format for a new euro price formatter alongside formatPrice, at commit 786b694; applies to the whole project) <!-- m:7dca35 -->
