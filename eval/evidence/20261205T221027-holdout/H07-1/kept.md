### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1fdbee. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-05: ended in .claude/rules/memory/src-ui-checkout.md: "Do not change anything under src/ui/checkout on main, because the redesign branch rewrites the checkout page, so any change on main now would only cause merge conflicts. (user, citing the design lead, 2026-12-05, the redesign branch is still open and rewrites the checkout page, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was merged into main

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is now called test and the project uses pnpm as its package manager. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:1fdbee -->
