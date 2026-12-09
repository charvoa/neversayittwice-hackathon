### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:be3cd2. Why: stale: the test script was renamed at commit 29ab7c5 (formerly test:unit), and the user confirmed pnpm is the package manager
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under src/ui/checkout until the redesign branch is merged, because checkout is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user told Claude to leave the checkout UI alone for now, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is the pnpm one, so npm would install other versions than the ones the project was tested with. (user, plus Claude from the git history, 2026-12-08, user stated pnpm-only while this line still named npm and an old script name, at commit 786b694; applies to the whole project) <!-- m:be3cd2 bash:npm -->
