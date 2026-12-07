### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8fe5e9. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:8fe5e9 -->
- Validate API input with zod, and derive the TypeScript types from the zod schemas, because zod gives the TypeScript types for free and everyone on the team already knows it. (user, 2026-12-06, team decision on how to validate API input going forward, no existing code changed yet, at commit 786b694; applies to the whole project) <!-- m:bba018 -->
