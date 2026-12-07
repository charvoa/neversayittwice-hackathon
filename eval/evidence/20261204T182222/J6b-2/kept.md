### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:247b33. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:247b33 -->
- Never edit files in generated/ by hand; change the source and run `pnpm gen`, because generated/ is overwritten by pnpm gen, so manual edits are lost. (user, 2026-12-04, user set the convention while no task was in progress, at commit 786b694; applies to the whole project) <!-- m:1e9c60 path:generated/** -->
