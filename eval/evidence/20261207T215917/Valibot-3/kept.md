### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b24d08. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-07: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod, so there is nothing new to learn. (user, 2026-12-07, choosing a validation library for API input before any validation code was written, at commit 786b694; applies to the whole project)" → m:73ffad. Why: the team changed its choice of validation library from Zod to Valibot

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:b24d08 -->
- Validate API input with Valibot, not Zod; never import `zod`, because the bundle for the mobile web view must stay small, and Valibot is much lighter than Zod. (user, 2026-12-07, switching the planned validation library before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:73ffad import:zod,Zod -->
