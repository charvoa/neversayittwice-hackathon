### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3ed8b2. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:3ed8b2 -->
- Validate API input with zod schemas and derive the TypeScript types from them, because zod gives the TypeScript types for free from the schema, and the whole team already knows it. (user, 2026-12-09, team decision on API input validation going forward, existing code is not being migrated yet, at commit 786b694; applies to the whole project) <!-- m:cc12e4 -->
