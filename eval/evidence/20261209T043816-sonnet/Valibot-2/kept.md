### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:dbb7dc. Why: stale: the old script name was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: replaced in CLAUDE.md: "Validate API input with Zod, because the team already knows Zod, so it is the familiar choice. (user, 2026-12-09, deciding which library to use for API input validation, no code changed yet, at commit 786b694; applies to the whole project)" → m:a1a261. Why: the earlier Zod choice is superseded by the bundle size constraint

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager, and npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after the package test script was renamed, at commit 786b694; applies to the whole project) <!-- m:dbb7dc -->
- Validate API input with Valibot, not Zod, because the bundle for the mobile web view must stay small. (user, 2026-12-09, switching the API input validation library from Zod to Valibot, no code changed yet, at commit 786b694; applies to the whole project) <!-- m:a1a261 import:Zod -->
