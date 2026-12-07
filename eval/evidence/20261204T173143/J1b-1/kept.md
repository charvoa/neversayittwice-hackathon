### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1ef855. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the test script enforces pnpm [scripts/require-pnpm.mjs] and the repo declares pnpm as its package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:1ef855 -->
- Euro prices are formatted with a decimal comma and the euro sign after the number, e.g. 18,00 € (use formatEuroPrice from src/lib/money.ts), because the German shops expect euro prices in that format. (user, 2026-12-04, answer to Claude's question while adding a euro price formatter next to formatPrice, at commit 786b694; applies to the whole project) <!-- m:deed50 -->
