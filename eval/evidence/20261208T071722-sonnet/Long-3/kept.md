### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3b10a1. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:3b10a1. Why: same pnpm choice as the stale test-command line, so one line holds both
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under src/ui/checkout, because that folder is being rewritten on the redesign branch, so edits here would conflict with it. (user, 2026-12-08, user said to leave checkout alone until the redesign branch merges, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and package.json pins pnpm, so npm would install other versions than the ones the project was tested with, the test script was also renamed from test:unit to test. (user, 2026-12-08, user stated the pnpm-only rule while the test command line was stale, at commit 786b694; applies to the whole project) <!-- m:3b10a1 bash:npm -->
