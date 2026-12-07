### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:98951a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-06: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod. (user, 2026-12-06, choosing a validation library for API input, before any validation code was written, at commit 786b694; applies to the whole project)" → m:001308. Why: switched from Zod to Valibot for bundle size

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:98951a -->
- Validate API input with Valibot, not Zod, because the bundle for the mobile web view must stay small. (user, 2026-12-06, revisiting the validation library choice before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:001308 import:Zod -->
