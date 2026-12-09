### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:63bf18. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:63bf18. Why: the test script is now test, run through pnpm; npm is blocked by scripts/require-pnpm.mjs

### CLAUDE.md

- Run unit tests with `pnpm test`, not `npm test`, because npm refuses to run this project: package.json pins pnpm and the lockfile is pnpm, so npm test fails with a lockfile mismatch and would otherwise install other versions than the ones the project was tested with. (Claude, after a failed command, 2026-12-08, npm test failed in a session, pnpm test ran the same suite, at commit 786b694; applies to the whole project) <!-- m:63bf18 bash:npm+test -->
