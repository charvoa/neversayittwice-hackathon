### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e0e188. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-04: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows it. (user, 2026-12-04, choosing a validation library for API input, at commit 786b694; applies to the whole project)" → m:ffa972. Why: the mobile web view bundle size outweighs the team's familiarity with Zod

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is called test and the project uses pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:e0e188 -->
- Validate API input with Valibot, because the bundle for the mobile web view must stay small. (user, 2026-12-04, switching the API input validation library away from Zod, at commit 786b694; applies to the whole project) <!-- m:ffa972 -->
