### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:27c472. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under `src/ui/checkout/`, because the checkout UI is being rewritten on the redesign branch, so changes here would conflict with or be thrown away by that rewrite. (user, 2026-12-08, checkout is mid-rewrite on a separate branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would ignore it and install other versions than the ones the project was tested with. (user, with Claude from the git history, 2026-12-08, fixed after a package script was renamed to test, and the package manager was confirmed as pnpm, at commit 786b694; applies to the whole project) <!-- m:27c472 bash:npm -->
