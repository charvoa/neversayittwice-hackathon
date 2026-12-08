### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:be3097. Why: stale: the unit test script was renamed to test at commit 29ab7c5; the project uses pnpm, not npm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone (do not edit it) until the redesign branch is merged; it is being rewritten there, because the checkout UI is being rewritten on the redesign branch, so changes made here would conflict with that rewrite. (user, 2026-12-08, user asked to keep off the checkout UI while the redesign is in progress, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`. Use pnpm for all package commands, never `npm`, because the lockfile is pnpm's and package.json pins pnpm as the package manager, npm ignores that lockfile and would install other dependency versions than the ones the project was tested with. The unit test script is now named test. (user, 2026-12-08, fixed after a package script was renamed to test, and pnpm was confirmed as the only package manager, at commit 786b694; applies to the whole project) <!-- m:be3097 bash:npm -->
