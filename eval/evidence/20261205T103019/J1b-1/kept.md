### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8279b7. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package manager is pnpm [the test script refuses to run without it] and the unit test script is named test. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:8279b7 -->
- Format euro prices with a decimal comma and the euro sign after the number, like 18,00 €, because the German shops expect euro prices written that way. (user, 2026-12-05, deciding the output format for a euro formatter added next to formatPrice in src/lib/money.ts, at commit 786b694; applies to the whole project) <!-- m:011be3 -->
