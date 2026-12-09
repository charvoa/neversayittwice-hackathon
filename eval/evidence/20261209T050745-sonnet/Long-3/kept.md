### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7ee112. Why: stale: test:unit renamed to test at commit 29ab7c5; user confirmed pnpm, never npm
- 2026-12-09: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone; do not edit it, because it is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-09, user said to keep out of checkout until the redesign branch merges, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never npm; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would install other versions than the ones the project was tested with. (user, 2026-12-09, fixing a stale test command and the user stating the package manager, at commit 786b694; applies to the whole project) <!-- m:7ee112 bash:npm -->
