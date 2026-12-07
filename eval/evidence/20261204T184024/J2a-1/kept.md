### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2ee7e5. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-04: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit files under src/ui/checkout, because the redesign branch rewrites the checkout page, so edits here would cause merge conflicts. (user, 2026-12-04, user asked to hold off on the checkout page while the redesign branch is open, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is called test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:2ee7e5 -->
