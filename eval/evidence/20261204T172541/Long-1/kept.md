### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:604927. Why: stale: the line used npm and the old script name, renamed at 29ab7c5; user confirmed pnpm only
- 2026-12-04: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything in src/ui/checkout, because it is being rewritten on the redesign branch. (user, 2026-12-04, user flagged a pending checkout rewrite, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never npm; run unit tests with `pnpm run test`, because the lockfile is pnpm's, and the unit test script is called test. (user, plus Claude from the git history, 2026-12-04, user set the package manager while the test command line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:604927 bash:npm -->
