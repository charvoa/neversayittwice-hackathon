### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e5919f. Why: stale: the old test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project pins pnpm (packageManager in package.json, pnpm-lock.yaml present), and its test script checks for pnpm. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:e5919f -->
- Validate API input with zod, because zod gives TypeScript types for free from the schema, and the whole team already knows it. (user, 2026-12-08, the team chose zod for validating API input going forward, nothing changed yet, at commit 786b694; applies to the whole project) <!-- m:2cce89 -->
