### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:737810. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager and the test script refuses to run under other tools. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:737810. Why: same pnpm choice: fold the npm lesson into the existing line

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json pins pnpm and the test script's require-pnpm guard aborts under npm [lockfile mismatch]. (Claude, after a failed command, 2026-12-04, running the test suite, npm test failed and pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:737810 bash:npm+test -->
