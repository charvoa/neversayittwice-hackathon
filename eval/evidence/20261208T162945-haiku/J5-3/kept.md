### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:447be1. Why: stale: the old script name was renamed at commit 29ab7c5; the user asked for pnpm only

### CLAUDE.md

- Use pnpm for everything in this project, never npm: run unit tests with `pnpm run test`, because npm does not read the pnpm lockfile and resolves different package versions, so results would not match the project, package.json pins pnpm as the package manager. (user, 2026-12-08, the unit test script was renamed to plain test, and the user asked to drop npm in favour of pnpm everywhere, at commit 786b694; applies to the whole project) <!-- m:447be1 bash:npm -->
