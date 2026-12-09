### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:9d9859. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone until the redesign branch is merged; it is being rewritten there, because the checkout UI is being rewritten on the redesign branch, so changes on main would conflict with it. (user, 2026-12-08, user asked to keep off the checkout UI during the redesign, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`; never use npm, the lockfile is pnpm's, because the project uses pnpm and its lockfile is pnpm's, npm would resolve other versions. (user, with Claude correcting the stale test command, 2026-12-08, the test script was renamed and the team standardised on pnpm, at commit 786b694; applies to the whole project) <!-- m:9d9859 bash:npm -->
