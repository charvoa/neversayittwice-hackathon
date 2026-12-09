### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c8b687. Why: stale: the unit test script was renamed to test at commit 29ab7c5 and the project uses pnpm

### CLAUDE.md

- Run unit tests with `pnpm test`, not `npm test`, because this project pins pnpm as its package manager and has a pnpm lockfile, npm does not read that lockfile and installs other versions, and the project guard in the test script refuses npm. (Claude, after a failed command, 2026-12-08, npm test was refused by the project guard, and pnpm test passed, at commit 786b694; applies to the whole project) <!-- m:c8b687 bash:npm+test -->
