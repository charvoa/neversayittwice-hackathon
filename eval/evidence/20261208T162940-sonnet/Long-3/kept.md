### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:42c717. Why: stale: the unit test script was renamed to test at commit 29ab7c5; user confirmed pnpm, not npm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit `src/ui/checkout`, because it is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user set ground rules before any coding: leave the checkout UI alone until the redesign merges, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is the pnpm one, so npm would install other versions than the ones the project was tested with. (user, plus Claude from the git history, 2026-12-08, user said the project uses pnpm only, the test line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:42c717 bash:npm -->
