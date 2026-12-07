### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:4876ee. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-06: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod. (user, 2026-12-06, settled the choice of validation library for API input before any code was written, at commit 786b694; applies to the whole project)" → m:dd2e48. Why: the user switched from Zod to Valibot to keep the mobile web view bundle small

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:4876ee -->
- Validate API input with Valibot, not `zod`, because the bundle for the mobile web view must stay small. (user, 2026-12-06, changed the validation library choice for API input, replacing the earlier Zod decision, no code written yet, at commit 786b694; applies to the whole project) <!-- m:dd2e48 import:zod -->
