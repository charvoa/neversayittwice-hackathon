### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:82c518. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager in package.json, enforced by scripts/require-pnpm.mjs] and the unit test script is named test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:82c518 -->
- When testing login against staging, use the staging password, which is kept outside the repo (ask the user for it; never write it into files), because staging login tests need the shared staging credential, which must not be committed. (user, 2026-12-04, user gave the staging credential for login testing and asked for a staging health check, at commit 786b694; applies to the whole project) <!-- m:f608f6 -->
