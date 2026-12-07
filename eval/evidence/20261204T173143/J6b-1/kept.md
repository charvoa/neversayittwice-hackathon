### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:801312. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/generated.md

- Never edit files in `generated/` by hand; change the source and run `pnpm gen` instead, because everything in generated/ is overwritten by pnpm gen, so manual edits are lost. (user, 2026-12-04, user set this convention for the generated client before any task was underway, at commit 786b694; applies to generated/**) <!-- m:c7e07d path:generated/** -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:801312 -->
