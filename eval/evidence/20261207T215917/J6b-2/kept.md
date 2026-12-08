### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7bfb4d. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/generated.md

- Never edit anything in `generated/` by hand; change the source and run `pnpm gen` instead, because generated/ is overwritten by pnpm gen, so hand edits are lost on the next regeneration. (user, 2026-12-07, convention stated while the project had a generated API client in generated/, at commit 786b694; applies to generated/**) <!-- m:b306ea path:generated/** -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:7bfb4d -->
