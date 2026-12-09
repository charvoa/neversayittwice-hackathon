### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:db2947. Why: stale: the test script was renamed at commit 29ab7c5; package manager is pnpm
- 2026-12-09: ended in .claude/rules/memory/src-ui-checkout.md: "Do not change anything under src/ui/checkout; it is being rewritten on the redesign branch, because the checkout UI is being rewritten on the redesign branch and edits here would conflict with it. (user, 2026-12-09, user said to leave checkout alone until the redesign branch is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`. Use pnpm for all package commands, never `npm`, because the project uses pnpm and its lockfile is pnpm's, npm would not read that lockfile and would install other versions than the ones the project was tested with. The script is now named test, so the old command no longer works. (user, 2026-12-09, fixed a stale test command after the script rename and set pnpm as the only package manager, at commit 786b694; applies to the whole project) <!-- m:db2947 bash:npm -->
