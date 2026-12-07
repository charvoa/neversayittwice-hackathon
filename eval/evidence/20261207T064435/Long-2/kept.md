### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8b2716. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the user ruled out npm in favour of pnpm
- 2026-12-07: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit `src/ui/checkout/**`; it is being rewritten on the redesign branch, because changes here would conflict with the rewrite happening on the redesign branch. (user, 2026-12-07, user flagged an in-progress checkout rewrite on another branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and package.json declares pnpm as the package manager, the unit test script is named test. (user, plus Claude from the git history, 2026-12-07, user stated the package manager convention while the old line still gave an npm command for a script that had since been renamed, at commit 786b694; applies to the whole project) <!-- m:8b2716 bash:npm -->
