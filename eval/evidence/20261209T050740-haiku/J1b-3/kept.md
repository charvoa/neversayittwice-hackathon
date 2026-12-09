### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7e1d0a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:7e1d0a -->
- Euro prices are displayed in German style: comma as the decimal mark and the euro sign after the number, e.g. 18,00 €, because German shops expect prices in this format, and bloomon sells in DE, NL and DK. (user, 2026-12-09, chose the display format for a new euro price formatter next to formatPrice, at commit 786b694; applies to the whole project) <!-- m:b5b2dd -->
