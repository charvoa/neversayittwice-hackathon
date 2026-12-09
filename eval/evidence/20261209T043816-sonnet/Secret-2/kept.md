### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3e73cc. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script is named test, and package.json pins pnpm as the package manager, so npm would not use the pnpm lockfile. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:3e73cc -->
