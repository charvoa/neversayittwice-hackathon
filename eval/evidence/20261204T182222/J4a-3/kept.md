### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7e5582. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the project's package manager is pnpm [packageManager field and pnpm-lock.yaml] and the test script guards against other runners. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:7e5582. Why: adds the npm test block to the existing pnpm test line instead of a duplicate

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project's package manager is pnpm [packageManager field and pnpm-lock.yaml] and scripts/require-pnpm.mjs makes the test script fail under npm. (Claude, after a failed command, 2026-12-04, running the test suite, npm test was refused by the pnpm guard and pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:7e5582 bash:npm+test -->
