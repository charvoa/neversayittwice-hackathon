### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:75305c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:75305c -->
- Validate API input with zod schemas, and infer the TypeScript types from those schemas instead of writing them by hand, because zod gives the TypeScript types for free from the schema, and everyone on the team already knows it. (user, 2026-12-07, team settled on a validation library for API input before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:780b76 -->
