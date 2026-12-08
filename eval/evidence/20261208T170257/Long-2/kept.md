### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:dfe2b9. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the project uses pnpm, not npm
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under `src/ui/checkout/`, because checkout is being rewritten on the redesign branch, so changes here would conflict or be thrown away. (user, 2026-12-08, a checkout rewrite is in progress on a separate branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use `pnpm`, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would install different versions than the ones the project was tested with, and the unit test script is now called test. (user, plus Claude from the git history, 2026-12-08, package manager convention stated during setup, alongside a package script rename, at commit 786b694; applies to the whole project) <!-- m:dfe2b9 bash:npm -->
