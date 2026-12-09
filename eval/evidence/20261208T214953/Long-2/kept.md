### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:321247. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and npm contradicts the pnpm-only rule
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under `src/ui/checkout/`, because it is being rewritten on the redesign branch, so changes here would conflict with or be lost in that rewrite. (user, 2026-12-08, checkout UI is mid-rewrite on a separate branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would ignore it and install different versions from the ones the project was tested with, package.json names the unit test script test. (user, plus Claude from the git history, 2026-12-08, package manager convention set while fixing a stale test command, at commit 786b694; applies to the whole project) <!-- m:321247 bash:npm -->
