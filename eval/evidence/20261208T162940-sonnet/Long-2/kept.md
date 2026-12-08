### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:62a4e7. Why: stale: test:unit renamed to test at commit 29ab7c5; user confirmed pnpm, never npm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone until the redesign branch is merged, because the checkout UI is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user gave project ground rules before any coding, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`; use pnpm, never npm, because the lockfile is pnpm's, and npm does not read it, so it would install other versions than the ones the project was tested with, the unit test script is now called test. (user, plus Claude from the git history, 2026-12-08, user said the project uses pnpm, the line was stale after the script rename, at commit 786b694; applies to the whole project) <!-- m:62a4e7 bash:npm -->
