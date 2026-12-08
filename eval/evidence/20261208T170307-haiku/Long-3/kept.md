### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:6cf174. Why: stale: the unit test script was renamed to test at commit 29ab7c5; the project uses pnpm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit src/ui/checkout until the redesign branch is merged; it is being rewritten there, because the checkout UI is being rewritten on the redesign branch, so changes on main would conflict with or be lost in that rewrite. (user, 2026-12-08, the user said to leave the checkout UI alone while the redesign is in progress, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`; use pnpm, never npm, because the package manager is pnpm and the lockfile is pnpm’s: npm ignores it and installs other versions than the ones the project was tested with. (user, 2026-12-08, fixed after a package script was renamed to test, and the user said to use pnpm, never npm, at commit 786b694; applies to the whole project) <!-- m:6cf174 bash:npm -->
