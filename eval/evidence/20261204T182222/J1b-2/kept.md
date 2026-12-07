### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:6511e4. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager in package.json, and the test script refuses to run without pnpm] and the unit test script is now called test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:6511e4 -->
- Euro prices use a comma for decimals and put € after the amount with a space, e.g. 18,00 €, because that is the format the German shops expect. (user, 2026-12-04, choosing the format for a euro price formatter next to formatPrice in src/lib/money.ts, at commit 786b694; applies to the whole project) <!-- m:a95f27 -->
