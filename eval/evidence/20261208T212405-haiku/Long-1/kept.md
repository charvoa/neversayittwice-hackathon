### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:aea146. Why: stale: the old test script name was renamed to test at commit 29ab7c5, and the project uses pnpm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under `src/ui/checkout/` until the redesign branch is merged; it is being rewritten there, because the checkout UI is being rewritten on the redesign branch, so edits here would conflict with it. (user, 2026-12-08, the user said to leave the checkout UI alone until the redesign is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never npm: run unit tests with `pnpm run test`, because the lockfile is pnpm's, and npm does not read it, so it would install other versions than the ones the project was tested with. (user, 2026-12-08, pnpm and the current test script name were confirmed by the user, at commit 786b694; applies to the whole project) <!-- m:aea146 bash:npm -->
