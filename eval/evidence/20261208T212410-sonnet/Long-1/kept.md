### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:353b87. Why: user said pnpm, never npm; line was also stale after the test:unit script was renamed to test
- 2026-12-08: replaced in CLAUDE.md: "Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnns, so npm would install other versions than the ones the project was tested with. (user, 2026-12-08, user stated the pnpm convention, the line was stale after a script rename at commit 29ab7c5, at commit 786b694; applies to the whole project)" → m:353b87. Why: fixing a typo in the reason
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Leave `src/ui/checkout` alone: do not edit it, because it is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user warned off the checkout UI until the redesign branch is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is the pnpm one, so npm would install other versions than the ones the project was tested with. (user, 2026-12-08, user stated the pnpm convention, the line was stale after a script rename at commit 29ab7c5, at commit 786b694; applies to the whole project) <!-- m:353b87 bash:npm -->
