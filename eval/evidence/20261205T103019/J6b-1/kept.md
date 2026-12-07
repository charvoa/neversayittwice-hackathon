### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:fae288. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/generated.md

- Never edit anything in generated/ by hand; change the source and run `pnpm gen`, because pnpm gen overwrites generated/, so hand edits are lost. (user, 2026-12-05, user set the convention for the generated API client, at commit 786b694; applies to generated/**) <!-- m:269647 path:generated/** -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is named test. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:fae288 -->
