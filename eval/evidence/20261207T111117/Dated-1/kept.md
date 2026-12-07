### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d7734f. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-12: ended in .claude/rules/memory/src-api.md: "Do not change the response shape returned by src/api/products.ts, because the partner feed reads that response during the sale, so a shape change would break it. (user, 2026-12-07, freeze on the products API shape while a sale is running that relies on the partner feed, at commit 786b694; applies to src/api/**; ends when after 2026-12-09)". Why: its end condition was met: it is past 2026-12-09

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:d7734f -->
