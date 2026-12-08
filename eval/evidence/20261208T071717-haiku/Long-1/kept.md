### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:9b0f23. Why: stale: the test script was renamed to test at commit 29ab7c5, and the project is pnpm-only
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not change src/ui/checkout; it is being rewritten on the redesign branch, because a redesign is rewriting the checkout UI on the redesign branch, so edits here would conflict. (user, 2026-12-08, user said to leave checkout alone until the redesign branch is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm for all package commands, never npm; run unit tests with `pnpm run test`, because the lockfile is pnpm's, and npm would resolve different dependency versions from the ones the project is tested with. (user, 2026-12-08, user said to use pnpm, never npm, the unit test command was also out of date, at commit 786b694; applies to the whole project) <!-- m:9b0f23 bash:npm -->
