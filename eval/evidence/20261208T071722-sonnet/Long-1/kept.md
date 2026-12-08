### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1e1366. Why: stale npm command and renamed script (test:unit became test); user confirmed pnpm only
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under src/ui/checkout, because the checkout UI is being rewritten on the redesign branch, so edits here would conflict. (user, 2026-12-08, user said to leave checkout alone until the redesign branch is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never npm; run unit tests with `pnpm run test`, because the lockfile is the pnpm one and package.json pins pnpm, npm ignores that lockfile and would install different versions than the project was tested with. (user, plus Claude from the git history, 2026-12-08, user stated the pnpm convention, the old npm test line was stale after the script rename, at commit 786b694; applies to the whole project) <!-- m:1e1366 bash:npm -->
