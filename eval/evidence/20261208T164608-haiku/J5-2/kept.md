### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:60ed2c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; the project uses pnpm, not npm

### CLAUDE.md

- Use pnpm for every package command, not npm: run unit tests with `pnpm run test`, because the lockfile is pnpm's, and npm would resolve other versions of the dependencies than the ones the project was tested with. (user, 2026-12-08, the project convention was set to pnpm, and the stale test command line was fixed in the same edit, at commit 786b694; applies to the whole project) <!-- m:60ed2c bash:npm -->
