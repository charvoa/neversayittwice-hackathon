### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:999aa9. Why: stale: test:unit renamed to test at 29ab7c5, and the project uses pnpm, not npm

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's, so npm would resolve different dependency versions than the ones the project was tested with. (user, 2026-12-08, package manager convention set while the unit-test line was out of date after a script rename, at commit 786b694; applies to the whole project) <!-- m:999aa9 bash:npm -->
