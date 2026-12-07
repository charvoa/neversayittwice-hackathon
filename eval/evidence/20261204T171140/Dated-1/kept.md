### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:4113b0. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: ended in .claude/rules/memory/src-api.md: "Do not change the response shape in src/api/products.ts, because the partner feed reads that response during the sale. (user, 2026-12-04, the sale runs until 2026-12-06 and the partner feed depends on the current shape, at commit 786b694; applies to src/api/**; ends when after 2026-12-05)". Why: its end condition was met: it is past 2026-12-05

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:4113b0 -->
