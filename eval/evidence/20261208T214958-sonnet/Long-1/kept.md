### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:32414a. Why: user said pnpm only, never npm; the old unit-test script was renamed to test at commit 29ab7c5
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone (no edits), because the checkout UI is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user asked to keep hands off checkout until the redesign branch merges, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is the pnpm one and package.json pins pnpm, so npm would install other versions than the ones the project was tested with. (user, 2026-12-08, user stated pnpm is the package manager, the stale test command line was fixed at the same time, at commit 786b694; applies to the whole project) <!-- m:32414a bash:npm -->
