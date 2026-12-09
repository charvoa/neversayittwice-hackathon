### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:651a78. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; user confirmed pnpm, never npm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone; do not edit it, because it is being rewritten on the redesign branch, so changes here would conflict. (user, 2026-12-08, user said to avoid the checkout UI until the redesign branch is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is the pnpm one, and npm would install other versions than the ones the project was tested with, the script is now called test. (user, plus Claude from the git history, 2026-12-08, user stated the package manager while the test line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:651a78 bash:npm -->
