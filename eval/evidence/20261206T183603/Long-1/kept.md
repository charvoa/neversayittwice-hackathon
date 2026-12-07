### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:4ea127. Why: stale: test:unit was renamed to test at 29ab7c5, and the project uses pnpm, not npm
- 2026-12-06: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit `src/ui/checkout/`; it is being rewritten on the redesign branch, because the checkout UI is being rewritten on the redesign branch, so changes here would conflict or be lost. (user, 2026-12-06, the user flagged it while the checkout redesign was in progress, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never npm; run unit tests with `pnpm run test`, because pnpm's lockfile is the one checked in, and the unit-test script is now called test. (user, 2026-12-06, the user stated the package manager, the test script had also been renamed at commit 29ab7c5, at commit 786b694; applies to the whole project) <!-- m:4ea127 bash:npm -->
