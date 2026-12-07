### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d876b1. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project pins pnpm as its package manager and the test script refuses to run under other managers. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:d876b1 -->
- Format euro prices with a decimal comma and the euro sign after the number, e.g. 18,00 €, because the German shops expect that format. (user, 2026-12-04, settling the format for a new euro formatter next to formatPrice in src/lib/money.ts, at commit 786b694; applies to the whole project) <!-- m:49409d -->
