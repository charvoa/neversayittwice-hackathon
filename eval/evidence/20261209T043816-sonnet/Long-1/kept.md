### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c87c85. Why: user said pnpm only; the old line named npm and the script renamed at commit 29ab7c5
- 2026-12-09: ended in .claude/rules/memory/src-ui-checkout.md: "Do not touch src/ui/checkout until the redesign branch is merged, because the checkout UI is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-09, user warned about the checkout folder while setting out project conventions, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would install other versions than the ones the project was tested with. (user, plus Claude from the git history, 2026-12-09, user stated the package manager, the old test line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:c87c85 bash:npm -->
