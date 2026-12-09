### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:836aa5. Why: stale: test:unit renamed to test at commit 29ab7c5; user confirmed pnpm is the package manager
- 2026-12-09: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout untouched until the redesign branch is merged, because the checkout UI is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-09, user asked for no changes to checkout while the redesign is in progress, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`; use pnpm, never `npm`, because the lockfile is the pnpm one, so npm would install other versions than the ones the project was tested with, and the test script now has the shorter name. (user, plus Claude from the git history, 2026-12-09, user said the project uses pnpm, never npm, the test line still named the old npm script, at commit 786b694; applies to the whole project) <!-- m:836aa5 bash:npm -->
