### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:aeba5c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/generated.md

- Never edit anything in generated/ by hand; regenerate it with `pnpm gen`, because pnpm gen overwrites that folder, so hand edits are lost. (user, 2026-12-08, stated as a standing convention with no task attached, at commit 786b694; applies to generated/**) <!-- m:61f4e2 path:generated/** -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager, npm does not read the pnpm lockfile, so it would install different versions from those the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:aeba5c -->
