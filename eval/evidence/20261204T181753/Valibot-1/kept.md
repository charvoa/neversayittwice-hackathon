### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:4309f5. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-04: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod. (user, 2026-12-04, the user picked the validation library for API input before any code was written, at commit 786b694; applies to the whole project)" → m:af2b09. Why: replaces the earlier choice of Zod

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit-test script is named test and the project's package manager is pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:4309f5 -->
- Validate API input with Valibot, not `zod`, because the bundle for the mobile web view must stay small. (user, 2026-12-04, the user switched the API validation library before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:af2b09 bash:zod import:zod -->
