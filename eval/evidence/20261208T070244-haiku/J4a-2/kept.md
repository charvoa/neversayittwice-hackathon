### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:cdc4ea. Why: stale: the old test:unit script was renamed to test at commit 29ab7c5, and npm is not the package manager here

### CLAUDE.md

- Run unit tests with `pnpm test`, not `npm test`, because the project pins pnpm as its package manager in package.json and npm refuses to run its test script (lockfile mismatch). (Claude, from the git history and a failed command, 2026-12-08, running the test suite after the script rename, npm test failed and pnpm test passed, at commit 786b694; applies to the whole project) <!-- m:cdc4ea bash:npm+test -->
