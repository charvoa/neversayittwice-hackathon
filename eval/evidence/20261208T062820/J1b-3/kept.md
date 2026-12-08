### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:185e01. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Prices are integers in pence; format them with `formatPrice` from `src/lib/money.ts`." → m:14a21f. Why: extended to cover the new euro formatter and its agreed format

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:185e01 -->
- Prices are integers in the minor unit (pence or cents); format pounds with `formatPrice` and euros with `formatEuroPrice`, both from `src/lib/money.ts`. Euro prices use the German style: decimal comma and the euro sign after the number, e.g. 18,00 €, because German shops expect euro prices written as 18,00 €. (user, 2026-12-08, a euro formatter was added next to formatPrice and the euro format had to be chosen, at commit 786b694; applies to the whole project) <!-- m:14a21f -->
