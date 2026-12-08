### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d4a3ab. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; the project now uses pnpm only, not npm

### CLAUDE.md

- Use `pnpm` for everything, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile, so only pnpm installs what the project was tested with. (user, script name from the git history, 2026-12-07, switching the project fully to pnpm, and fixing the unit test command after a package script rename, at commit 786b694; applies to the whole project) <!-- m:d4a3ab bash:npm -->
