### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f0c86e. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:f0c86e -->
- Euro prices are formatted with a comma as the decimal separator and the € symbol after the amount, e.g. 18,00 €, because German shops expect this price format. (user, 2026-12-08, the user chose the format for a euro price formatter next to formatPrice in src/lib/money.ts, at commit 786b694; applies to the whole project) <!-- m:3adb4b -->
