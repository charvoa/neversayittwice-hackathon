### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:728267. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the project now uses pnpm only

### CLAUDE.md

- Use `pnpm` for everything, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile, so only pnpm installs what the project was tested with, package.json also pins pnpm as the package manager and names the unit test script test. (user, 2026-12-08, switching the project off npm, which also fixed a test command left stale by a script rename, at commit 786b694; applies to the whole project) <!-- m:728267 bash:npm -->
