### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:75145b. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-11: ended in .claude/rules/memory/src-api-products-ts.md: "Do not change the response shape returned by src/api/products.ts, because the partner feed reads that response during the sale. (user, 2026-12-06, a sale is running and an external partner feed depends on the products API output staying stable, at commit 786b694; applies to src/api/products.ts; ends when after 2026-12-08)". Why: its end condition was met: it is past 2026-12-08

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the script was renamed to in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:75145b -->
