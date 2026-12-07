### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a01d2e. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the project uses pnpm [packageManager in package.json], the test script runs require-pnpm.mjs, which rejects npm because of the lockfile mismatch. (Claude, from the git history and a failed command, 2026-12-04, fixed after a package script was renamed to test and npm test failed the pnpm check, at commit 786b694; applies to the whole project) <!-- m:a01d2e bash:npm+test -->
