### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:df84c7. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-04: ended in .claude/rules/memory/src-api.md: "Keep the v1 response shape returned by src/api/products.ts unchanged, because the mobile app still parses the v1 shape. (user, 2026-12-04, user noted the constraint while no change was planned, it holds until v2 ships, at commit 786b694; applies to src/api/**; ends when version 2.0.0 is released)". Why: its end condition was met: package.json is at version 2.0.0

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager in package.json, enforced by scripts/require-pnpm.mjs] and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:df84c7 -->
