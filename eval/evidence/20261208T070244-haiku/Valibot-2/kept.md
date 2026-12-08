### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:82077c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod, so using it keeps validation familiar to everyone working on the API. (user, 2026-12-08, chose the input validation library for API requests, nothing coded yet, at commit 786b694; applies to the whole project)" → m:8c1395. Why: Replaces the earlier Zod choice; the user changed the plan

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:82077c -->
- Validate API input with Valibot, not Zod, because the mobile web view bundle must stay small, because the mobile web view bundle must stay small, and Valibot is smaller than Zod. (user, 2026-12-08, the team had chosen Zod for API input validation, then changed the plan to Valibot for bundle size, nothing coded yet, at commit 786b694; applies to the whole project) <!-- m:8c1395 import:Zod -->
