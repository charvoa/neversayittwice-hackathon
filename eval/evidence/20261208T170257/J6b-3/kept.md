### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e6e4b8. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:e6e4b8 -->
- Never edit anything in `generated/` by hand; regenerate it with `pnpm gen`, because pnpm gen overwrites the generated/ folder, so hand edits are lost. (user, 2026-12-08, stated as a standing convention for the generated client code, at commit 786b694; applies to the whole project) <!-- m:521683 path:generated/** -->
