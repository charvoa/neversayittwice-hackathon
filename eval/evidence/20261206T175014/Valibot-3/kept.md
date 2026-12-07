### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:cea253. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-06: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod, so there is nothing new to learn. (user, 2026-12-06, choosing the validation library for API input before any validation code was written, at commit 786b694; applies to the whole project)" → m:d17e5b. Why: user changed the validation library choice from Zod to Valibot

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:cea253 -->
- Validate API input with Valibot, not `zod`, because the bundle for the mobile web view must stay small. (user, 2026-12-06, switching the API input validation library from Zod before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:d17e5b import:zod -->
