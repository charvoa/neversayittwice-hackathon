### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:bcd7c5. Why: stale: the script was renamed to test at commit 29ab7c5; the project uses pnpm, not npm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under src/ui/checkout; it is being rewritten on the redesign branch, because the redesign branch rewrites checkout, so edits here would conflict with that work until it is merged. (user, 2026-12-08, user said to leave checkout alone until the redesign branch is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Run unit tests with `pnpm run test`; never use `npm`, because package.json pins pnpm as the package manager and the lockfile is pnpm's, npm ignores that lockfile and would install different dependency versions than the ones the project is tested with. (user, 2026-12-08, updated the unit test command after a script rename, and a pnpm-only rule was set, at commit 786b694; applies to the whole project) <!-- m:bcd7c5 bash:npm -->
