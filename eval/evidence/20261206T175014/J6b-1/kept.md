### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f4d28a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/generated.md

- Never edit files in `generated/` by hand; regenerate them with `pnpm gen`, because pnpm gen overwrites everything in generated/, so manual edits are lost. (user, 2026-12-06, the user set a convention for the generated client code, at commit 786b694; applies to generated/**) <!-- m:e37a30 path:generated/** -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:f4d28a -->
