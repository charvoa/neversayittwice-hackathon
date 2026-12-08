### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f8ffe8. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; user confirmed pnpm, never npm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under src/ui/checkout, because the checkout UI is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user set this boundary until the redesign branch is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is the pnpm one and package.json pins pnpm, npm ignores that lockfile and would install other versions than the project was tested with. (user, plus Claude from the git history, 2026-12-08, fixed a stale test command after the script rename, and the user stated pnpm is the package manager, at commit 786b694; applies to the whole project) <!-- m:f8ffe8 bash:npm -->
