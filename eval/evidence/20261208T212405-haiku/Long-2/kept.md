### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7e09be. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone; it is being rewritten on the redesign branch, because the checkout is being rewritten on the redesign branch, and edits here would collide with that rewrite. (user, 2026-12-08, user asked to leave checkout alone until the redesign branch is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`; use pnpm, never npm, for all package commands, because package.json pins pnpm as the package manager and the lockfile is pnpm's, npm does not read it and would install other versions than the ones the project was tested with. (user, with Claude fixing the stale test command, 2026-12-08, fixed after a package script was renamed to test, and the team confirmed pnpm-only, at commit 786b694; applies to the whole project) <!-- m:7e09be bash:npm -->
