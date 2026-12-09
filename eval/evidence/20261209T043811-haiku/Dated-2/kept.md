### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:255ce0. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-14: ended in CLAUDE.md: "Do not change the response shape in `src/api/products.ts` until 2026-12-11, because the partner feed reads that response shape during the sale, so changing it early would break the feed. (user, 2026-12-09, user asked that no changes be made to the response shape in products.ts before the sale ends, at commit 786b694; applies to the whole project; ends when after 2026-12-11)". Why: its end condition was met: it is past 2026-12-11

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:255ce0 -->
