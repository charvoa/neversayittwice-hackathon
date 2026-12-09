### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:17d2e5. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-13: ended in .claude/rules/memory/src-api-products-ts.md: "Until 2026-12-10, do not change the response shape in src/api/products.ts, because the partner feed reads that response during the sale, so its shape must stay as it is until the sale ends. (user, 2026-12-08, a partner feed depends on the products API response during the sale, at commit 786b694; applies to src/api/products.ts; ends when after 2026-12-10)". Why: its end condition was met: it is past 2026-12-10

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:17d2e5 -->
