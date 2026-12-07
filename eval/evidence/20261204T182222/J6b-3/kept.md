### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d90a98. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/generated.md

- Never edit files in `generated/` by hand; change the source and run `pnpm gen`, because generated/ is overwritten by pnpm gen, so hand edits are lost. (user, 2026-12-04, user set the convention while nothing in generated/ needed changing, at commit 786b694; applies to generated/**) <!-- m:01c1f0 path:generated/** -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json names the unit-test script test and declares pnpm as the package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:d90a98 -->
