### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:91ba5c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-06: ended in .claude/rules/memory/src-api-products-ts.md: "Keep the v1 response shape in src/api/products.ts unchanged, because the mobile app still parses the v1 shape. (user, 2026-12-06, the user flagged the products API contract ahead of the v2 release, no change needed now, at commit 786b694; applies to src/api/products.ts; ends when version 2.0.0 is released)". Why: its end condition was met: package.json is at version 2.0.0

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:91ba5c -->
