### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8a2b80. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the script was renamed to `test` in package.json, and pnpm is the package manager package.json declares. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:8a2b80. Why: same pnpm choice; add the npm test failure and block it

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because the test script is named `test` in package.json, and pnpm is the declared package manager, `npm test` is refused by scripts/require-pnpm.mjs (lockfile mismatch). (Claude, after a failed command, 2026-12-06, npm test failed while running the test suite, pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:8a2b80 bash:npm+test -->
