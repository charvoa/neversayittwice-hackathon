### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8a4be2. Why: stale and contradicted: npm is ruled out and the test:unit script was renamed to test at commit 29ab7c5
- 2026-12-08: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit `src/ui/checkout/`, because it is being rewritten on the redesign branch, so changes here would conflict with or be lost in that rewrite. (user, 2026-12-08, checkout UI under active rewrite on another branch, at commit 786b694; applies to src/ui/checkout/**; ends when the redesign branch is merged)". Why: its end condition was met: the redesign branch was squash-merged into main, then deleted

### CLAUDE.md

- Use pnpm, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would install other versions than the ones the project was tested with, the unit test script is called test in package.json. (user, script name from the git history, 2026-12-08, package manager stated during project setup, test script renamed at commit 29ab7c5, at commit 786b694; applies to the whole project) <!-- m:8a4be2 bash:npm -->
