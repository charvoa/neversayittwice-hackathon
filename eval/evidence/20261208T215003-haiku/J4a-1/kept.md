### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c959e2. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:c959e2. Why: npm test fails here; pnpm run test works

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json pins pnpm as the package manager and scripts/require-pnpm.mjs makes npm fail with a lockfile mismatch, the test script was renamed to test at commit 29ab7c5, so the old test:unit name no longer exists. (Claude, after a failed command, 2026-12-08, running the test suite after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:c959e2 bash:npm+test -->
