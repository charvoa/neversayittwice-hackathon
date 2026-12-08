### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:938df1. Why: stale: test:unit renamed to test at commit 29ab7c5; user confirmed pnpm over npm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone: do not edit it, because it is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user said to hold off on checkout UI until the redesign merges, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`, for everything in this project; run unit tests with pnpm run test, because the lockfile is pnpm's, so npm would install other versions than the ones the project was tested with. (user, plus Claude from the git history, 2026-12-08, user said to use pnpm never npm, which also fixed a stale test command, at commit 786b694; applies to the whole project) <!-- m:938df1 bash:npm -->
