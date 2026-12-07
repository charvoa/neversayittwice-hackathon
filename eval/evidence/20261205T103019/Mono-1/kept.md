### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:18cbc8. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the test script is the unit-test entry point and refuses to run outside pnpm [scripts/require-pnpm.mjs]. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 0fcf520; applies to the whole project) <!-- m:18cbc8 -->
