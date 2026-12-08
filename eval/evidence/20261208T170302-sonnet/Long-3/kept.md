### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:db3d07. Why: stale: the old test script name was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone; do not edit it, because it is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user asked that checkout UI stay untouched until the redesign branch merges, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is the pnpm one, so npm would install other versions than the ones the project was tested with. (user, plus Claude from the git history, 2026-12-08, user said to use pnpm not npm, which also fixed a stale test command after a script rename, at commit 786b694; applies to the whole project) <!-- m:db3d07 bash:npm -->
