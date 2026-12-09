### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:9e6cdb. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/generated.md

- Never edit anything in generated/ by hand, because it is overwritten by `pnpm gen`, so manual changes are lost. (user, 2026-12-08, user stated a convention about the generated client folder, at commit 786b694; applies to generated/**) <!-- m:472a86 path:generated/** -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:9e6cdb -->
