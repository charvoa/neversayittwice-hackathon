### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a0b018. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:a0b018 -->
- Never edit anything in `generated/` by hand; regenerate it with `pnpm gen`, because pnpm gen overwrites generated/, so hand edits are lost. (user, 2026-12-06, stated as a project convention for the generated client, at commit 786b694; applies to the whole project) <!-- m:4a0651 path:generated/** -->
