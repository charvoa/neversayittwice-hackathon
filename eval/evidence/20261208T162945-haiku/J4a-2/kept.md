### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:bc1639. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:bc1639. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; the project uses pnpm, and npm test is refused by scripts/require-pnpm.mjs

### CLAUDE.md

- Run unit tests with `pnpm test`, not `npm test`, because package.json pins pnpm as the package manager, and npm refuses to run the test script here (lockfile mismatch), npm also does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, after a failed command, 2026-12-08, npm test failed with a lockfile mismatch, pnpm test ran the suite fine, at commit 786b694; applies to the whole project) <!-- m:bc1639 bash:npm+test -->
