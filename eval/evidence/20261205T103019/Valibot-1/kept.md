### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2af105. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-05: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod. (user, 2026-12-05, the user settled which validation library to use for API input, before any validation code was written, at commit 786b694; applies to the whole project)" → m:6fa67f. Why: replaces the earlier Zod choice; bundle size for the mobile web view now outweighs team familiarity

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is called test. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:2af105 -->
- Validate API input with Valibot, not `zod`, because the bundle for the mobile web view must stay small. (user, 2026-12-05, the user changed the validation library choice before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:6fa67f bash:zod import:zod -->
