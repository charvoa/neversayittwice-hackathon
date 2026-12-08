### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b6ba48. Why: stale: test:unit was renamed to test at commit 29ab7c5, and npm test fails the pnpm guard

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json pins pnpm as the package manager and the test script refuses to run under npm, since npm does not read the pnpm lockfile and would install versions the project was not tested with. (Claude, after a failed command, 2026-12-08, running the test suite after the documented command stopped working, at commit 786b694; applies to the whole project) <!-- m:b6ba48 bash:npm+test -->
