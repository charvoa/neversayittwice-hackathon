### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:123997. Why: stale: test:unit renamed to test at commit 29ab7c5; user confirmed pnpm only
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave `src/ui/checkout` alone: do not edit it until the redesign branch is merged, because the checkout UI is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user warned about the checkout folder while setting out project conventions, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and package.json pins pnpm, so npm would install other versions than the ones the project was tested with. (user, plus Claude from the git history, 2026-12-08, user said to use pnpm not npm, the old test command line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:123997 bash:npm -->
