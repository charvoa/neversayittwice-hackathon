### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7b22bb. Why: contradicted the pnpm-only decision and pointed at the test:unit script, renamed to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile, and package.json names the unit-test script test. (user, 2026-12-07, the team moved this project fully to pnpm, and the test script had been renamed, at commit 786b694; applies to the whole project) <!-- m:7b22bb bash:npm -->
