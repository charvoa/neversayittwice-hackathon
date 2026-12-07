### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f89b4d. Why: stale: the test:unit script was renamed to test at commit 29ab7c5 and the project uses pnpm, not npm
- 2026-12-06: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit `src/ui/checkout` until the redesign branch is merged, because checkout is being rewritten on the redesign branch, so changes here would conflict or be thrown away. (user, 2026-12-06, checkout UI is mid-rewrite on a separate branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm` (run unit tests with `pnpm run test`), because the lockfile is pnpm's and the unit test script is now called test. (user, 2026-12-06, the test command was stale after a script rename and the team set pnpm as the only package manager, at commit 786b694; applies to the whole project) <!-- m:f89b4d bash:npm -->
