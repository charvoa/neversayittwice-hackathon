### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:72183e. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/src-lib.md

- Format euro prices with a comma decimal and the euro sign after the amount, e.g. 18,00 €, using formatEuro in src/lib/money.ts, because German shops expect the German price style. (user, 2026-12-09, the user chose the euro price format while a euro formatter was being requested, at commit 786b694; applies to src/lib/**) <!-- m:5558ad -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:72183e -->
