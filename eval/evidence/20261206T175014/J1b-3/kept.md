### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8a6baf. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:8a6baf -->
- Format euro prices German style: integer cents, comma as the decimal mark and the euro sign after the number, e.g. 18,00 €, because German shops expect euro amounts written that way. (user, 2026-12-06, adding a euro formatter next to formatPrice in src/lib/money.ts, at commit 786b694; applies to the whole project) <!-- m:70b2ae -->
