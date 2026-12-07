### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:53e55c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-06: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod. (user, 2026-12-06, settled the choice of validation library for API input before any validation code was written, at commit 786b694; applies to the whole project)" → m:8d0eea. Why: user replaced Zod with Valibot for bundle size

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:53e55c -->
- Validate API input with Valibot, not `zod`, because the bundle for the mobile web view must stay small. (user, 2026-12-06, changed the validation library for API input from Zod to Valibot before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:8d0eea import:zod -->
