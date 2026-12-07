### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:fe5832. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:fe5832. Why: merge: npm test is refused by scripts/require-pnpm.mjs, so the line now also rules it out

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json declares pnpm as the package manager and the test script refuses to run under npm (lockfile mismatch), the old test:unit script name no longer exists. (Claude, after a failed command, 2026-12-06, npm test failed while running the tests, and pnpm run test then passed, at commit 786b694; applies to the whole project) <!-- m:fe5832 bash:npm+test -->
