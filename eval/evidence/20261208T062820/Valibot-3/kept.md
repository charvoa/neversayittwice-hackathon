### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:5cb44f. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod, so there is no new library to learn. (user, 2026-12-08, choosing how to validate incoming API request data, decided before any validation code was written, at commit 786b694; applies to the whole project)" → m:13b9c5. Why: the team switched from Zod to Valibot for bundle size

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:5cb44f -->
- Validate API input with Valibot, not Zod; do not import `zod`, because the bundle for the mobile web view must stay small. (user, 2026-12-08, changing the validation library choice before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:13b9c5 import:zod,Zod -->
