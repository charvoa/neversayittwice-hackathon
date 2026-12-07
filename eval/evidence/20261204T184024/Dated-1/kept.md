### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f3f81b. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: ended in .claude/rules/memory/src-api-products-ts.md: "Do not change the response shape of src/api/products.ts, because the partner feed reads this response during the sale. (user, 2026-12-04, the user announced a freeze on the products API response shape for the duration of the sale, at commit 786b694; applies to src/api/products.ts; ends when after 2026-12-06)". Why: its end condition was met: it is past 2026-12-06

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is named test and the project uses pnpm as its package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:f3f81b -->
