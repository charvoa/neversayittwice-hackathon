### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:010949. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/generated.md

- Never edit anything in generated/ by hand; regenerate it with `pnpm gen`, because generated/ is overwritten by pnpm gen, so manual edits are lost. (user, 2026-12-06, user set a convention about the generated client folder, at commit 786b694; applies to generated/**) <!-- m:7deacd path:generated/** -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:010949 -->
