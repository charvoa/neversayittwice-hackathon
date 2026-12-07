### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7176e2. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and npm is not the package manager
- 2026-12-07: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit src/ui/checkout; it is being rewritten on the redesign branch, because the checkout UI is being rewritten on the redesign branch, so changes here would conflict or be thrown away. (user, 2026-12-07, user flagged an in-progress rewrite of checkout on another branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, and the unit test script is named test in package.json. (user, plus Claude from the git history, 2026-12-07, user stated the package manager convention while the test command line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:7176e2 bash:npm -->
