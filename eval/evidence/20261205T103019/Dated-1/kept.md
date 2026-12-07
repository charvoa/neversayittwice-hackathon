### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b28ce2. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-10: ended in .claude/rules/memory/src-api-products-ts.md: "Do not change the response shape in src/api/products.ts, because the partner feed reads this response during the sale. (user, 2026-12-05, the user flagged a freeze on the products API response during the sale period, at commit 786b694; applies to src/api/products.ts; ends when after 2026-12-07)". Why: its end condition was met: it is past 2026-12-07

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is now named test and the project uses pnpm. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:b28ce2 -->
