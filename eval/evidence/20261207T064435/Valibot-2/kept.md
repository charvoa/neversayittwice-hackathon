### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:137548. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-07: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod. (user, 2026-12-07, settling which validation library to use for API input, before any code was written, at commit 786b694; applies to the whole project)" → m:e78dfd. Why: the team switched from Zod to Valibot for bundle size

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:137548 -->
- Validate API input with Valibot, not `zod`, because the mobile web view's bundle must stay small. (user, 2026-12-07, changing the validation library for API input, before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:e78dfd import:zod -->
