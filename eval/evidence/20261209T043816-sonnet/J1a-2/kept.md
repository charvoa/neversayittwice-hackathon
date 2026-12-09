### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:10cae0. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:10cae0 -->
- Validate API input with Zod and derive the TypeScript types from the Zod schemas, because the team already knows Zod, and inferring types from the schemas gives the TypeScript types for free instead of maintaining them by hand. (user, 2026-12-09, settling the approach for API input validation going forward, no code written yet, at commit 786b694; applies to the whole project) <!-- m:e7f472 -->
