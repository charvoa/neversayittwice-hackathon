### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:165a6b. Why: stale: npm contradicts the pnpm rule, and test:unit was renamed to test at commit 29ab7c5
- 2026-12-04: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit src/ui/checkout; it is being rewritten on the redesign branch, because changes here would conflict with the rewrite on the redesign branch. (user, 2026-12-04, user flagged an in-progress checkout redesign on another branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's. (user, plus Claude from the git history, 2026-12-04, user stated the package manager, the unit test script is now called test, at commit 786b694; applies to the whole project) <!-- m:165a6b bash:npm -->
