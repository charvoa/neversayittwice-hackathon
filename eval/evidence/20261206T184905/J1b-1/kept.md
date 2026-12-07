### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:dd1f64. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:dd1f64 -->
- Format euro prices with a decimal comma and the euro sign after the amount, e.g. 18,00 €, because the German shops expect prices in that format. (user, 2026-12-06, choosing the format for a new euro formatter next to formatPrice in src/lib/money.ts, at commit 786b694; applies to the whole project) <!-- m:a61704 -->
