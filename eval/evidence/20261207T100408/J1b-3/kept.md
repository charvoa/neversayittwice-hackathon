### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7ad526. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:7ad526 -->
- Euro prices use the German style: comma as the decimal mark and the euro sign after the number, e.g. 18,00 €, because German shops expect euro prices written this way. (user, 2026-12-07, choosing the format for a new euro price formatter next to formatPrice in src/lib/money.ts, at commit 786b694; applies to the whole project) <!-- m:551e8f -->
