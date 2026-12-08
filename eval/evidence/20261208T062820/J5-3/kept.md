### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d8f182. Why: stale: test:unit was renamed to test at commit 29ab7c5, and the project now uses pnpm instead of npm

### CLAUDE.md

- Use `pnpm` for every package command, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile, and package.json pins pnpm as the package manager and names the unit-test script test. (user, 2026-12-08, switching the project wholly to pnpm, which also fixed the stale unit-test command, at commit 786b694; applies to the whole project) <!-- m:d8f182 bash:npm -->
