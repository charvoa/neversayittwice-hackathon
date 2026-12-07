### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:aa821d. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-07: ended in .claude/rules/memory/src-api-products-ts.md: "Keep the v1 response shape returned by src/api/products.ts unchanged, because the mobile app still parses the v1 shape. (user, 2026-12-07, user flagged this ahead of the v2 API, no code change needed now, at commit 786b694; applies to src/api/products.ts; ends when version 2.0.0 is released)". Why: its end condition was met: package.json is at version 2.0.0

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:aa821d -->
