### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d7cf96. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:d7cf96. Why: add matcher so npm test is caught before it runs

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project declares pnpm in package.json and a guard script makes npm test fail with a lockfile-mismatch error. (Claude, after a failed command, 2026-12-07, npm test failed while running the test suite, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:d7cf96 bash:npm+test -->
