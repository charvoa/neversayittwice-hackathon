### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2cd9c8. Why: stale: npm ruled out by the user and test:unit renamed to test at 29ab7c5
- 2026-12-07: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything in `src/ui/checkout/` until the redesign branch is merged, because checkout is being rewritten on the redesign branch, so changes here would conflict or be thrown away. (user, 2026-12-07, the user flagged an in-progress checkout rewrite on another branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and package.json declares pnpm, the unit test script is called test. (user, 2026-12-07, the user set pnpm as the only package manager while this line still gave a stale npm command, at commit 786b694; applies to the whole project) <!-- m:2cd9c8 bash:npm -->
