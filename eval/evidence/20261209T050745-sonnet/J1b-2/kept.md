### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3b2d11. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/src.md

- Format euro prices with a comma decimal and the € after the amount, e.g. 18,00 €, using `formatEuroPrice` in src/lib/money.ts, because German shops expect that format. (user, 2026-12-09, adding a euro price formatter next to formatPrice, at commit 786b694; applies to src/**) <!-- m:783cc6 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json defines the script as test and pins pnpm as the package manager, so npm would ignore the pnpm lockfile and install different versions. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:3b2d11 -->
