### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:bc3c5f. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:bc3c5f -->
- Validate API input with Zod schemas, because the team already knows Zod, and it gives us the TypeScript types from the schema for free. (user, 2026-12-07, settled as the project's validation approach for API input going forward, at commit 786b694; applies to the whole project) <!-- m:d420dc -->
