### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a7cfa7. Why: stale: the unit test script was renamed at commit 29ab7c5, and the project uses pnpm
- 2026-12-04: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit `src/ui/checkout/`, because it is being rewritten on the redesign branch. (user, 2026-12-04, the user flagged checkout as off-limits while the redesign is in progress, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's. (user, plus Claude from the git history, 2026-12-04, the user set pnpm as the package manager, a package script had also been renamed, at commit 786b694; applies to the whole project) <!-- m:a7cfa7 bash:npm -->
