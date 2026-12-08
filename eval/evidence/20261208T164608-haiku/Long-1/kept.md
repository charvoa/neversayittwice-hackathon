### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b7e9fc. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone: it is being rewritten on the redesign branch, because the checkout UI is being rewritten on the redesign branch, and edits here would conflict with that rewrite. (user, 2026-12-08, user asked to keep off the checkout UI while the redesign is in progress, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`. Use `pnpm`, never `npm`, because the package test script is named test, and the project uses pnpm: its lockfile is pnpm's, and npm does not read it, so it would install other versions than the ones the project was tested with. (user, and Claude from the git history, 2026-12-08, fixed after a package script was renamed to test, and the user confirmed pnpm-only, at commit 786b694; applies to the whole project) <!-- m:b7e9fc bash:npm -->
