### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:45af58. Why: stale: the unit test script was renamed at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the unit test script is now called test, and package.json pins pnpm as the package manager, npm does not read the pnpm lockfile and would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:45af58. Why: stale: the unit test script was renamed at commit 29ab7c5; the user settled on pnpm
- 2026-12-09: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone; it is being rewritten on the redesign branch, because the checkout UI is being rewritten on the redesign branch and must not be touched until that is merged. (user, 2026-12-09, the user asked for no changes under src/ui/checkout until the redesign merge, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`, in this project; run unit tests with `pnpm run test`, because the lockfile is pnpm's, and package.json pins pnpm as the package manager, npm would not read the lockfile and would install other dependency versions than the ones the project was tested with. (user, 2026-12-09, the user said the project uses pnpm and that npm must not be used, and the unit test script is now called test, at commit 786b694; applies to the whole project) <!-- m:45af58 bash:npm -->
