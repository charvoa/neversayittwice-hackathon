### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e074db. Why: stale: test:unit was renamed to test at 29ab7c5 and package.json pins pnpm@9.12.0

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile, so installs and runs drift from what the project was tested with. (user, 2026-12-08, switching the project wholly to pnpm and fixing the unit test command after a package script rename, at commit 786b694; applies to the whole project) <!-- m:e074db bash:npm -->
