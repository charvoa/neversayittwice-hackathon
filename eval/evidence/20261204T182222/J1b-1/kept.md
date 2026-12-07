### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d21860. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project's package manager is pnpm [the test script enforces it] and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:d21860 -->
- Euro prices use a comma as the decimal separator and put the euro sign after the number, like 18,00 €, because the German shops expect euro prices in that format. (user, 2026-12-04, choosing the format for a euro price formatter next to formatPrice in src/lib/money.ts, at commit 786b694; applies to the whole project) <!-- m:70cab9 -->
