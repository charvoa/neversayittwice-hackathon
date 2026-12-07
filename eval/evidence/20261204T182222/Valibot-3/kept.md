### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:963fce. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-04: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod. (user, 2026-12-04, settling which validation library to use for API input, before any code was written, at commit 786b694; applies to the whole project)" → m:376e65. Why: bundle size for the mobile web view now outweighs team familiarity with Zod

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit-test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:963fce -->
- Validate API input with Valibot, not `zod`, because the bundle for the mobile web view must stay small. (user, 2026-12-04, switching the API input validation library from Zod to Valibot, before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:376e65 bash:zod import:zod -->
