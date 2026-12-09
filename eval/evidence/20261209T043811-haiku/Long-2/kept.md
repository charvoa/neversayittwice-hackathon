### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b2ea75. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:b2ea75. Why: settles the package manager choice and fixes the stale test command in one line
- 2026-12-09: ended in .claude/rules/memory/src-ui-checkout.md: "Leave `src/ui/checkout` alone; it is being rewritten on the redesign branch, because the checkout UI is being rewritten on the redesign branch, so edits here would conflict with or be lost in that rewrite. (user, 2026-12-09, the user asked for no changes to checkout while the redesign is in progress, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use `pnpm`, never `npm`: run unit tests with `pnpm run test`, because the package manager is pnpm and the lockfile is pnpm's, npm ignores that lockfile and would install other versions than the ones the project was tested with, and the test:unit script was renamed to test. (user, 2026-12-09, set when the user said to use pnpm and the test script name had changed, at commit 786b694; applies to the whole project) <!-- m:b2ea75 bash:npm -->
