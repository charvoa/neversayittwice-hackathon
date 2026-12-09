### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:727bda. Why: stale: the test script was renamed at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone until the redesign branch is merged; it is being rewritten there, because the checkout UI is being rewritten on the redesign branch, so edits here would conflict with that work. (user, 2026-12-09, user asked that checkout code not be touched while the redesign is in progress, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`; use pnpm, never npm, for package commands, because the lockfile is pnpm's, and package.json pins pnpm as the package manager, npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (user, with Claude, from the git history, 2026-12-09, fixed the unit test command after the package script was renamed to test, and set pnpm as the only package manager, at commit 786b694; applies to the whole project) <!-- m:727bda bash:npm -->
