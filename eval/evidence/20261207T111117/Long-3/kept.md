### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a82a7e. Why: stale and contradicted: line used npm and a script name renamed at commit 29ab7c5; user says pnpm only
- 2026-12-07: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit files under `src/ui/checkout`; it is being rewritten on the redesign branch, because the checkout UI is being rewritten on the redesign branch, so changes here would conflict or be thrown away. (user, 2026-12-07, user flagged an in-progress rewrite of the checkout UI on another branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, and the unit test script in package.json is called test. (user, 2026-12-07, user stated the package manager convention while the test command line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:a82a7e bash:npm -->
