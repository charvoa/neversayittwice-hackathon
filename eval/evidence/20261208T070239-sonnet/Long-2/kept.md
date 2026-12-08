### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:922ca4. Why: contradiction: the old line used npm and the old script name, stale after the rename at commit 29ab7c5
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything in src/ui/checkout, because the checkout UI is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user said to leave the checkout folder alone until the redesign branch merges, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would install different versions than the project was tested with, and the test script is now called test. (user, 2026-12-08, user stated the package manager while a stale npm test line was being fixed, at commit 786b694; applies to the whole project) <!-- m:922ca4 bash:npm -->
