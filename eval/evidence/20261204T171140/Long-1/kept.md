### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:783fab. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; the user says the project uses pnpm, never npm
- 2026-12-04: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under src/ui/checkout, because it is being rewritten on the redesign branch. (user, 2026-12-04, user flagged an in-progress rewrite of checkout on another branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's. (user, plus Claude from the git history, 2026-12-04, user stated the package manager, the unit test script had also been renamed, at commit 786b694; applies to the whole project) <!-- m:783fab bash:npm -->
