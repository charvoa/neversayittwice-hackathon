### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:79ad74. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:79ad74 -->
- Euro prices use a decimal comma with the € sign after the amount and a space (e.g. 18,00 €); format them with `formatEuroPrice` from `src/lib/money.ts`, because this is the format the German shops expect. (user, 2026-12-06, choosing the format for a new euro price formatter next to formatPrice, at commit 786b694; applies to the whole project) <!-- m:37af31 -->
