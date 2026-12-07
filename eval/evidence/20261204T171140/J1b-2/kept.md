### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d5f6c6. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm and the test script refuses other package managers, the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:d5f6c6 -->
- Format euro prices with a decimal comma and the € sign after the amount, e.g. 18,00 €, because that is what the German shops expect. (user, 2026-12-04, choosing the format for a new euro price formatter next to formatPrice in src/lib/money.ts, at commit 786b694; applies to the whole project) <!-- m:ee19a5 -->
