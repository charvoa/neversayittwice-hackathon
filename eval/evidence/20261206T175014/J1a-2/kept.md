### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:cea1d8. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:cea1d8 -->
- Validate API input with Zod, because the team already knows Zod, and its schemas give us the TypeScript types without writing them separately. (user, 2026-12-06, settling the validation library for API input before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:4e37c3 -->
