### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1a2d0c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; the project uses pnpm, not npm
- 2026-12-04: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit files under `src/ui/checkout/` until the redesign branch is merged, because checkout is being rewritten on the redesign branch, so changes here would conflict or be thrown away. (user, 2026-12-04, user flagged an in-flight rewrite of the checkout UI, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never npm (`npm` is blocked); run unit tests with `pnpm run test`, because the lockfile is pnpm's, and the unit test script is now called test. (user, plus Claude from the git history, 2026-12-04, user set pnpm as the package manager, the old line used npm and a renamed script, at commit 786b694; applies to the whole project) <!-- m:1a2d0c bash:npm -->
