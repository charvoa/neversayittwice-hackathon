### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:cda30b. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package script is named test, and package.json pins pnpm as the package manager, npm does not read the pnpm lockfile, so it would install different versions from those the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:cda30b -->
