### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e498c0. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod, so it is the validation library we use for API input. (user, 2026-12-08, the user settled the API input validation approach at the start of the session, no code written yet, at commit 786b694; applies to the whole project)" → m:727b26. Why: the user changed the validation plan at the start of the session; nothing coded yet

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:e498c0 -->
- Validate API input with Valibot, not Zod, because the bundle for the mobile web view must stay small, and Valibot is smaller than Zod. (user, 2026-12-08, the validation library for API input was changed from Zod to Valibot before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:727b26 import:Zod -->
