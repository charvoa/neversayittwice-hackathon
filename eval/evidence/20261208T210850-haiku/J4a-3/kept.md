### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:345633. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:345633. Why: the test script was renamed to test at commit 29ab7c5; the project uses pnpm

### CLAUDE.md

- Run unit tests with `pnpm test`, not `npm test`, because npm does not read the pnpm lockfile and this project refuses to run under npm, so tests fail or run against other dependency versions, package.json pins pnpm as the package manager. (Claude, after a failed command, 2026-12-08, npm test failed here with a lockfile mismatch error, and pnpm test passed, at commit 786b694; applies to the whole project) <!-- m:345633 bash:npm+test -->
