### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:252e26. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the line used npm, which the user rules out
- 2026-12-06: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit files under `src/ui/checkout/`, because checkout is being rewritten on the redesign branch, so changes here would conflict or be thrown away. (user, 2026-12-06, user flagged an in-progress checkout rewrite on another branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, package.json declares pnpm as the package manager, and the unit test script is now called test. (user, plus Claude from the git history, 2026-12-06, user restated the package manager while the test command line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:252e26 bash:npm -->
