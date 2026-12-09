### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8a3161. Why: stale: the test script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under src/ui/checkout; it is being rewritten on the redesign branch, because the checkout is being rewritten on the redesign branch, so changes made here would conflict with that rewrite. (user, 2026-12-09, user asked to leave the checkout UI alone until the redesign is merged, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`: run unit tests with `pnpm run test`, because npm does not read the pnpm lockfile, so it would install other dependency versions than the ones the project was tested with. (user, with Claude fixing the stale line from the git history, 2026-12-09, fixed after the test script was renamed to test and the team confirmed pnpm-only, at commit 786b694; applies to the whole project) <!-- m:8a3161 bash:npm -->
