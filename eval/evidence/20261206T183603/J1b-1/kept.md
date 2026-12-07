### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:25c289. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:25c289 -->
- Euro prices use the German format: comma as decimal separator and the euro sign after the number with a space, e.g. 18,00 €, because the German shops expect euro prices written that way. (user, 2026-12-06, deciding the output format for a new euro formatter next to formatPrice in src/lib/money.ts, at commit 786b694; applies to the whole project) <!-- m:dd2511 -->
