### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:479963. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:479963. Why: the test script was renamed to test at commit 29ab7c5; package.json pins pnpm and require-pnpm refuses npm

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json pins pnpm as the package manager and scripts/require-pnpm.mjs refuses npm, so npm fails with a lockfile mismatch, npm does not read the pnpm lockfile and would install other versions than the ones the project was tested with. (Claude, after a failed command, 2026-12-08, npm test failed with a lockfile mismatch after the test script was renamed, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:479963 bash:npm+test -->
