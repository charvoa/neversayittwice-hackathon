### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1949e8. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:1949e8. Why: the pnpm choice and the stale test command are one line
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not change anything under src/ui/checkout; it is being rewritten on the redesign branch, because the checkout is being rewritten on the redesign branch and edits here would collide with it. (user, 2026-12-08, user asked to leave checkout alone until the redesign is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`: run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager, and npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with, the test:unit script was also renamed to test. (user, 2026-12-08, the team settled on pnpm after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:1949e8 bash:npm -->
