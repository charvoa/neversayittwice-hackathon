### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:09f918. Why: stale: the test script was renamed at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything in src/ui/checkout; it is being rewritten on the redesign branch, because the checkout UI is being rewritten on the redesign branch, so changes here would conflict with that work. (user, 2026-12-08, the user said to leave the checkout UI alone until the redesign branch is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`. Use pnpm, never npm, for package commands; the lockfile is pnpm’s, because the project uses pnpm and its lockfile is pnpm’s, npm does not read that lockfile, so it would install other versions than the ones the project was tested with. The unit test script is named test, so the test command runs that script. (user, with Claude checking the git history, 2026-12-08, fixed after the package script was renamed, and the user said to use pnpm, never npm, at commit 786b694; applies to the whole project) <!-- m:09f918 bash:npm -->
