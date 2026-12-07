### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c7b172. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json and the user both say pnpm, not npm
- 2026-12-07: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit `src/ui/checkout/`, because it is being rewritten on the redesign branch, so changes here would conflict. (user, 2026-12-07, user flagged the checkout rewrite in progress, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, and the unit test script is now called test. (user, plus Claude from the git history, 2026-12-07, user set the package manager convention, the old line also used a script name that no longer exists, at commit 786b694; applies to the whole project) <!-- m:c7b172 bash:npm -->
