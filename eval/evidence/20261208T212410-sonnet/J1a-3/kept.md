### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2e13e4. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:2e13e4 -->
- Validate API input with zod, and derive TypeScript types from the zod schemas, because types come for free from the schemas in TypeScript, and everyone on the team has already used zod. (user, 2026-12-08, team decided on a validation library for API input going forward, no code changed yet, at commit 786b694; applies to the whole project) <!-- m:cd5140 -->
