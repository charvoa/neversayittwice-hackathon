### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a819fa. Why: contradicted the new pnpm-only rule, and stale: the test:unit script was renamed to test at commit 29ab7c5
- 2026-12-07: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit files under src/ui/checkout, because it is being rewritten on the redesign branch, so changes here would conflict. (user, 2026-12-07, user flagged an in-progress checkout rewrite on another branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, and the unit test script in package.json is called test. (user, plus Claude from the git history, 2026-12-07, user set the package manager convention while the test command line was already stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:a819fa bash:npm -->
