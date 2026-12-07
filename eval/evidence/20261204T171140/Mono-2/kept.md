### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in packages/emails/CLAUDE.md: "Run unit tests with `pnpm run test`, because the test:unit script was renamed to test and the repo's package manager is pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit a412ff7; applies to the whole project)" → m:67c83c. Why: a mistaken edit replaced this package rule with the root test-command fix
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1f0070. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit-test script is now called test and the repo's package manager is pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit a412ff7; applies to the whole project) <!-- m:1f0070 -->

### packages/emails/.claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Check the templates with `pnpm run check:templates` after any change in src/." → m:67c83c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### packages/emails/CLAUDE.md

- Check the templates with `pnpm run check:templates` after any change in src/, because the emails package checks its templates with its own check:templates script. (Claude, after a mistaken edit, 2026-12-04, restoring a rule overwritten by mistake when an edit hit the wrong CLAUDE.md, at commit a412ff7; applies to the whole project) <!-- m:67c83c -->
