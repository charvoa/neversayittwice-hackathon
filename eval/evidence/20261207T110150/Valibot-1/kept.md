### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d3d2c6. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-07: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod. (user, 2026-12-07, settled the validation library for API input before any validation code was written, at commit 786b694; applies to the whole project)" → m:133c33. Why: user changed the validation library from Zod to Valibot for bundle size

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:d3d2c6 -->
- Validate API input with Valibot, not Zod, because the bundle for the mobile web view must stay small. (user, 2026-12-07, switched the validation library from Zod to Valibot before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:133c33 import:Zod -->
