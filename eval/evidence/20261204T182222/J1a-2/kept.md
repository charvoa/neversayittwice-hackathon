### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:87c571. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is named test and the project's package manager is pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:87c571 -->
- Validate API input with Zod, and derive the TypeScript types from the Zod schemas, because the team already knows Zod, and it gives us the TypeScript types without writing them by hand. (user, 2026-12-04, settling how API input is validated going forward, before any validation code was written, at commit 786b694; applies to the whole project) <!-- m:f85d0d -->
