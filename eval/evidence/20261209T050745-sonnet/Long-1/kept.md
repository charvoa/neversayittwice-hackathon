### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ac500f. Why: stale: test:unit was renamed to test at commit 29ab7c5; package.json pins pnpm
- 2026-12-09: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout untouched, because the checkout UI is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-09, user said not to touch checkout until the redesign branch is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use `pnpm`, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would install other versions than the ones the project was tested with, the unit test script is now called test. (user, plus Claude from the git history, 2026-12-09, fixed a stale test command after the script rename, user also said to use pnpm, never npm, at commit 786b694; applies to the whole project) <!-- m:ac500f bash:npm -->
