### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:530a3f. Why: stale test:unit command fixed and pnpm-only convention stated by the user
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave src/ui/checkout alone: do not edit it, because it is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user warned off the checkout UI while the redesign is in progress, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would install other versions than the ones the project was tested with. (user, 2026-12-08, user stated the package manager, the old test command was stale after the script rename, at commit 786b694; applies to the whole project) <!-- m:530a3f bash:npm -->
