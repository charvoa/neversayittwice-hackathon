### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:cfdfd0. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: ended in .claude/rules/memory/src-api-products-ts.md: "Keep the v1 response shape in src/api/products.ts unchanged until v2 ships, because the mobile app still parses the v1 response shape, so changing it would break the app before v2 is released. (user, 2026-12-09, user asked for no change to the v1 response shape in products.ts before the v2 release, at commit 786b694; applies to src/api/products.ts; ends when version 2 is released)". Why: its end condition was met: package.json is at version 2.0.0

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:cfdfd0 -->
