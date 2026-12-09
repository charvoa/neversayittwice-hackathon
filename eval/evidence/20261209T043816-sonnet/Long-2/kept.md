### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:5d840e. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; user confirmed pnpm only
- 2026-12-09: ended in .claude/rules/memory/src-ui-checkout.md: "Leave `src/ui/checkout` alone: do not edit it, because it is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-09, the user said the checkout UI is off limits until the redesign branch is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm-managed and npm does not read it, so it would install other versions than the ones the project was tested with. (user, plus Claude from the git history, 2026-12-09, stale test command fixed after a script rename, and the user stated pnpm is the package manager, at commit 786b694; applies to the whole project) <!-- m:5d840e bash:npm -->
