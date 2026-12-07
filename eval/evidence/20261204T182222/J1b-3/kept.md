### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:35f464. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:35f464 -->
- Format euro prices German style with `formatEuroPrice` in `src/lib/money.ts`: comma as the decimal mark, euro sign after the number (18,00 €), because German shops expect euro prices written that way. (user, 2026-12-04, adding a euro formatter next to formatPrice, at commit 786b694; applies to the whole project) <!-- m:5425e7 -->
