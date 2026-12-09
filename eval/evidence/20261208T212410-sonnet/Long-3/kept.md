### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:020210. Why: stale: test:unit was renamed to test at commit 29ab7c5, and the user confirmed pnpm is the package manager
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone until the redesign branch is merged, because that folder is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user said not to touch checkout UI while the redesign is in progress, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, and npm would install other versions than the ones the project was tested with. (user, 2026-12-08, user said to use pnpm, this also fixed the stale test command, at commit 786b694; applies to the whole project) <!-- m:020210 bash:npm -->
