### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:aee45d. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-04: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit files under src/ui/checkout until the redesign branch is merged, because the redesign branch rewrites the checkout page, so edits now would cause merge conflicts. (user, 2026-12-04, user paused work on checkout while the redesign branch is in progress, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is called test and the project uses pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:aee45d -->
