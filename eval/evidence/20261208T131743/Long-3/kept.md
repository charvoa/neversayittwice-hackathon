### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f704e1. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json and the user both say pnpm, not npm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under `src/ui/checkout/`, because checkout is being rewritten on the redesign branch, so changes here would conflict with that work. (user, 2026-12-08, checkout UI is mid-redesign on a separate branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the project lockfile is pnpm's, so npm would install other versions than the ones the project was tested with, the unit test script is named test in package.json. (user, 2026-12-08, fixed after a package script was renamed, and the package manager was confirmed as pnpm, at commit 786b694; applies to the whole project) <!-- m:f704e1 bash:npm -->
