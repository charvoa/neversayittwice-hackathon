### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:4ecb79. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-04: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod. (user, 2026-12-04, the team picked an input validation library for the API, no code changes yet, at commit 786b694; applies to the whole project)" → m:d323a6. Why: replaces the earlier Zod choice; bundle size for the mobile web view now outweighs team familiarity

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:4ecb79 -->
- Validate API input with Valibot, not Zod, because the bundle for the mobile web view must stay small. (user, 2026-12-04, the team switched the API validation library from Zod to Valibot before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:d323a6 -->
