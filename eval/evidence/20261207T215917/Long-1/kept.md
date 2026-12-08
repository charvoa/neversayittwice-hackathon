### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2744f1. Why: stale: test:unit was renamed to test at 29ab7c5 and the project uses pnpm, not npm
- 2026-12-07: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under `src/ui/checkout/`, because checkout is being rewritten on the redesign branch, so changes here would conflict with or be lost in that rewrite. (user, 2026-12-07, checkout redesign in progress on a separate branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm for all package scripts and installs, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would ignore it and install versions the project was not tested with. (user, plus Claude from the git history, 2026-12-07, package-manager convention stated while the test command line was found stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:2744f1 bash:npm -->
