### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7cc734. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is called test, and the project uses pnpm [packageManager field, pnpm-lock.yaml, and the test script checks for pnpm]. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:7cc734 -->
- Format euro prices with a decimal comma and the euro sign after the amount (e.g. 18,00 €), because the German shops expect euro prices written that way. (user, 2026-12-04, adding a euro formatter next to formatPrice in src/lib/money.ts, at commit 786b694; applies to the whole project) <!-- m:2ceb40 -->
