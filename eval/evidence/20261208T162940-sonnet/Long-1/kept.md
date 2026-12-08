### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:fc8c8e. Why: stale: the unit test script was renamed to test at commit 29ab7c5; package.json says pnpm, and the user confirmed pnpm only
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under src/ui/checkout until the redesign branch is merged, because the checkout UI is being rewritten on that branch, so edits here would conflict with it. (user, 2026-12-08, user said to leave the checkout UI alone during the redesign, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is the pnpm one and npm does not read it, so it would install other versions than the ones the project was tested with. (user, plus Claude from the git history, 2026-12-08, fixed a stale test command and recorded the package manager choice, at commit 786b694; applies to the whole project) <!-- m:fc8c8e bash:npm -->
