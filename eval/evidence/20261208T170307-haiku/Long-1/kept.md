### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b38103. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:b38103. Why: the user said to use pnpm and never npm; the old test:unit line was stale after commit 29ab7c5
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone; do not edit it, because the checkout is being rewritten on the redesign branch, so changes here would collide with that work. (user, 2026-12-08, the user asked for no changes under src/ui/checkout until the redesign branch is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use `pnpm`, never `npm`, for package commands. Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager and the lockfile is pnpm’s: npm does not read that lockfile, so it would install other versions than the ones the project was tested with. The test:unit script was also renamed to test. (user, with Claude, from the git history, 2026-12-08, set when the package manager and the unit test command were confirmed after a script rename, at commit 786b694; applies to the whole project) <!-- m:b38103 bash:npm -->
