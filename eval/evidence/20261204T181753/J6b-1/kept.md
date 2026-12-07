### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:0c2940. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/generated.md

- Never edit anything in `generated/` by hand; regenerate it with `pnpm gen`, because pnpm gen overwrites generated/, so manual edits are lost. (user, 2026-12-04, user set a convention for the generated API client directory, at commit 786b694; applies to generated/**) <!-- m:1a5982 path:generated/** -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json declares pnpm as the package manager and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:0c2940 -->
