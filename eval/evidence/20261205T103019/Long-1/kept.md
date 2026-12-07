### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:fb9852. Why: stale: the old unit-test script was renamed to test at commit 29ab7c5; the project uses pnpm, not npm
- 2026-12-05: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit files under src/ui/checkout, because it is being rewritten on the redesign branch. (user, 2026-12-05, user flagged an in-progress checkout rewrite on another branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's. (user, plus Claude from the git history, 2026-12-05, user set the package manager while the unit-test line in CLAUDE.md was already out of date after a script rename, at commit 786b694; applies to the whole project) <!-- m:fb9852 bash:npm -->
