### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:55dee5. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: ended in .claude/rules/memory/src-api.md: "Do not change the response shape returned by src/api/products.ts, because the partner feed reads that response during the sale. (user, 2026-12-04, user flagged a temporary freeze on the products API shape while a sale is running, at commit 786b694; applies to src/api/**; ends when after 2026-12-06)". Why: its end condition was met: it is past 2026-12-06

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the test script is the unit test entry point and refuses to run outside pnpm, which is the project's package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:55dee5 -->
