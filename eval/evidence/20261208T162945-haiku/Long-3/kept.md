### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:49572e. Why: stale: the test script was renamed at commit 29ab7c5; the user said to use pnpm, never npm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone; it is being rewritten on the redesign branch, because the checkout is being rewritten on the redesign branch, so edits here would conflict with that work. (user, 2026-12-08, the user said not to touch the checkout UI until the redesign is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`. Use pnpm for all package commands, never npm, because the project uses pnpm and its lockfile is pnpm's, npm does not read that lockfile, so it would install other versions than the ones the project was tested with. (user, with Claude fixing the stale line from the git history, 2026-12-08, fixed the stale test command after the script rename, and set pnpm as the only package manager, at commit 786b694; applies to the whole project) <!-- m:49572e bash:npm -->
