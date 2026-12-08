### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:09836e. Why: stale: the script was renamed at commit 29ab7c5; the project uses pnpm, not npm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone until the redesign branch is merged; it is being rewritten there, because the checkout is being rewritten on the redesign branch, so edits here would clash with that work. (user, 2026-12-08, the user asked to leave the checkout folder alone during the redesign, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`; use pnpm for all package commands, never npm, because the package manager is pnpm and the lockfile is pnpm’s, npm does not read it and would install other versions than the ones the project was tested with. The unit test script is now named test. (user, and Claude from the git history, 2026-12-08, fixed after a package script was renamed, and the user said to use pnpm, never npm, at commit 786b694; applies to the whole project) <!-- m:09836e bash:npm -->
